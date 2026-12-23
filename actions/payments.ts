"use server";

import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { needsPhotoConsent } from "@/lib/photo-consent";
import {
  tierForPlayer,
  priceForTier,
  SUBSCRIPTION_PLANS,
  calculateInstallmentSchedule,
  isValidPromoCode,
  PROMO_ONE_TIME_CENTS,
  PROMO_PLAN_TOTAL_CENTS,
} from "@/lib/pricing";

export type CheckoutState = { error?: string } | undefined;

/** Unix timestamp exactly one calendar month from now, used as the trial_end
 * that defers the first recurring installment charge until then — the
 * upfront deposit still bills immediately as a separate invoice item. */
function oneMonthFromNow(): number {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return Math.floor(d.getTime() / 1000);
}

const ALREADY_PAID_MESSAGE =
  "We already received a payment for this athlete. It can take a few minutes to show. Please don't pay again. If the profile still isn't live, contact us at jrodriguez@jrrecruiting.com.";

/**
 * True if this athlete has a finished Stripe checkout the webhook hasn't
 * recorded yet, so a parent who comes back right after paying isn't charged
 * twice.
 */
async function hasUnrecordedPayment(playerId: string) {
  const client = stripe;
  if (!client) return false;

  const [payments, plan] = await Promise.all([
    prisma.payment.findMany({
      where: { playerId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { stripeCheckoutSessionId: true },
    }),
    prisma.paymentPlanSubscription.findUnique({
      where: { playerId },
      select: { stripeCheckoutSessionId: true, stripeSubscriptionId: true },
    }),
  ]);
  const sessionIds = payments.map((p) => p.stripeCheckoutSessionId);
  // Once the webhook has recorded a plan it has a subscription id.
  if (plan && !plan.stripeSubscriptionId) sessionIds.push(plan.stripeCheckoutSessionId);

  const sessions = await Promise.all(
    sessionIds.map((id) => client.checkout.sessions.retrieve(id).catch(() => null))
  );
  return sessions.some((s) => s?.status === "complete");
}

export async function createListingCheckoutSession(
  playerId: string,
  _prevState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const session = await requireRole("PARENT");

  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player || player.parentId !== session.user.id) notFound();

  if (player.listingStatus === "ACTIVE") {
    redirect("/dashboard");
  }

  if (!stripe) {
    return {
      error:
        "Payments aren't configured yet on this environment. Add STRIPE_SECRET_KEY to enable checkout.",
    };
  }

  if (await hasUnrecordedPayment(playerId)) return { error: ALREADY_PAID_MESSAGE };

  const consentNeeded = await needsPhotoConsent(player);
  if (consentNeeded && formData.get("photoConsentAccepted") !== "on") {
    return { error: "Please confirm you have permission to publish the photo before continuing." };
  }

  const tier = tierForPlayer(player);
  const promoApplied = isValidPromoCode(formData.get("promoCode")?.toString(), tier);
  // Multi-year packages charge only year one here; the later years are
  // invoiced by the admin (the webhook records when the next one is due).
  const { firstPaymentCents } = priceForTier(tier);
  const totalCents = promoApplied ? PROMO_ONE_TIME_CENTS : firstPaymentCents;

  // A multi-year package is a commitment to every year, so the parent has
  // to say they understand that before being sent to Stripe. Enforced here,
  // not just in the form, so it can't be skipped.
  if (tier.billedAnnually && formData.get("agreementAccepted") !== "on") {
    return {
      error: `Please confirm you agree to the multi-year terms before continuing.`,
    };
  }

  const headersList = await headers();
  const origin = headersList.get("origin") ?? process.env.AUTH_URL ?? "http://localhost:3000";

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    // Lets a one-off special price be handled entirely in the Stripe
    // dashboard: create a coupon + promotion code there and the customer
    // enters it on Stripe's own checkout page. One-time payments only --
    // the installment-plan session below deliberately doesn't get this.
    // The webhook records session.amount_total, so the Payments page shows
    // what was actually charged after any discount.
    allow_promotion_codes: true,
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: totalCents,
          product_data: {
            name: `J.R. Recruiting listing — ${player.firstName} ${player.lastName} (${tier.name}${tier.billedAnnually ? `, year 1 of ${tier.years}` : ""})${promoApplied ? " — promo applied" : ""}`,
          },
        },
        quantity: 1,
      },
    ],
    success_url: `${origin}/dashboard/players/${playerId}/payment?success=1`,
    cancel_url: `${origin}/dashboard/players/${playerId}/payment?canceled=1`,
    metadata: {
      playerId,
      parentId: session.user.id,
      // Only multi-year packages carry these; the webhook reads them to
      // start the "next year due" reminder once the first year is paid.
      ...(tier.billedAnnually
        ? {
            agreementYears: String(tier.years),
            agreementAnnualCents: String(tier.annualRateCents),
            agreementAcceptedAt: new Date().toISOString(),
          }
        : {}),
    },
  });

  if (!checkoutSession.url) {
    return { error: "Could not start checkout. Please try again." };
  }

  await prisma.payment.create({
    data: {
      playerId,
      parentId: session.user.id,
      stripeCheckoutSessionId: checkoutSession.id,
      amountCents: totalCents,
      status: "PENDING",
    },
  });

  await prisma.player.update({
    where: { id: playerId },
    data: { listingStatus: "PENDING_PAYMENT", ...(consentNeeded ? { photoConsent: true } : {}) },
  });

  redirect(checkoutSession.url);
}

export async function createPaymentPlanCheckoutSession(
  playerId: string,
  _prevState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const session = await requireRole("PARENT");

  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player || player.parentId !== session.user.id) notFound();

  if (player.listingStatus === "ACTIVE") {
    redirect("/dashboard");
  }

  if (!stripe) {
    return {
      error:
        "Payments aren't configured yet on this environment. Add STRIPE_SECRET_KEY to enable checkout.",
    };
  }

  if (await hasUnrecordedPayment(playerId)) return { error: ALREADY_PAID_MESSAGE };

  const consentNeeded = await needsPhotoConsent(player);
  if (consentNeeded && formData.get("photoConsentAccepted") !== "on") {
    return { error: "Please confirm you have permission to publish the photo before continuing." };
  }

  const upfrontPercent = formData.get("upfrontPercent") === "30" ? 30 : 20;
  const tier = tierForPlayer(player);
  const plan = SUBSCRIPTION_PLANS[tier.id].find((p) => p.upfrontPercent === upfrontPercent);
  if (!plan) {
    return { error: "Invalid payment plan selected." };
  }

  const promoApplied = isValidPromoCode(formData.get("promoCode")?.toString(), tier);
  const schedule = calculateInstallmentSchedule(
    tier,
    plan,
    promoApplied ? PROMO_PLAN_TOTAL_CENTS : undefined
  );

  const headersList = await headers();
  const origin = headersList.get("origin") ?? process.env.AUTH_URL ?? "http://localhost:3000";
  const playerLabel = `${player.firstName} ${player.lastName} (${tier.name})${promoApplied ? " — promo applied" : ""}`;

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: schedule.upfrontCents,
          product_data: { name: `J.R. Recruiting listing deposit — ${playerLabel}` },
        },
        quantity: 1,
      },
      {
        price_data: {
          currency: "usd",
          unit_amount: schedule.monthlyCents,
          recurring: { interval: "month" },
          product_data: { name: `J.R. Recruiting monthly installment — ${playerLabel}` },
        },
        quantity: 1,
      },
    ],
    subscription_data: { trial_end: oneMonthFromNow() },
    success_url: `${origin}/dashboard/players/${playerId}/payment?success=1`,
    cancel_url: `${origin}/dashboard/players/${playerId}/payment?canceled=1`,
    metadata: { playerId, parentId: session.user.id, kind: "payment_plan" },
  });

  if (!checkoutSession.url) {
    return { error: "Could not start checkout. Please try again." };
  }

  await prisma.paymentPlanSubscription.upsert({
    where: { playerId },
    create: {
      playerId,
      parentId: session.user.id,
      stripeCheckoutSessionId: checkoutSession.id,
      tierId: tier.id,
      upfrontPercent,
      totalCents: schedule.totalCents,
      upfrontCents: schedule.upfrontCents,
      monthlyCents: schedule.monthlyCents,
      finalInstallmentCents: schedule.finalInstallmentCents,
      totalInstallments: schedule.totalInstallments,
      status: "ACTIVE",
    },
    update: {
      stripeCheckoutSessionId: checkoutSession.id,
      stripeSubscriptionId: null,
      stripeScheduleId: null,
      tierId: tier.id,
      upfrontPercent,
      totalCents: schedule.totalCents,
      upfrontCents: schedule.upfrontCents,
      monthlyCents: schedule.monthlyCents,
      finalInstallmentCents: schedule.finalInstallmentCents,
      totalInstallments: schedule.totalInstallments,
      installmentsPaid: 0,
      status: "ACTIVE",
      lastPaymentError: null,
      completedAt: null,
    },
  });

  await prisma.player.update({
    where: { id: playerId },
    data: { listingStatus: "PENDING_PAYMENT", ...(consentNeeded ? { photoConsent: true } : {}) },
  });

  redirect(checkoutSession.url);
}
