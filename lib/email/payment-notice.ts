import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { ADMIN_EMAIL } from "@/lib/email/resend";
import { scheduleOutboxFlush } from "@/lib/email/send";
import { formatCents } from "@/lib/pricing";

const TEMPLATE_KEY = "admin-payment-received";

/**
 * Queues the "payment received" email to the admin, once per Stripe object.
 * `ref` is the checkout session or invoice id: Stripe redelivers events, and
 * a redelivery must not send a second email for the same money.
 */
async function queueNotice(notice: {
  ref: string;
  amountCents: number;
  payerName: string;
  payerEmail: string;
  description: string;
  adminPath: string;
}) {
  const alreadyQueued = await prisma.emailOutbox.findFirst({
    where: { templateKey: TEMPLATE_KEY, payload: { path: ["ref"], equals: notice.ref } },
    select: { id: true },
  });
  if (alreadyQueued) return;

  const { amountCents, ...rest } = notice;
  await prisma.emailOutbox.create({
    data: {
      toEmail: ADMIN_EMAIL,
      templateKey: TEMPLATE_KEY,
      payload: { ...rest, amount: formatCents(amountCents) },
    },
  });
  scheduleOutboxFlush();
}

async function findPlayerName(playerId: string) {
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    select: { firstName: true, lastName: true },
  });
  return player ? `${player.firstName} ${player.lastName}` : null;
}

/**
 * Any paid Stripe Checkout: website sign-ups, payment plan deposits, and
 * payment links sent by hand (which carry no playerId).
 */
export async function notifyAdminOfCheckout(session: Stripe.Checkout.Session) {
  // "unpaid" means a delayed payment method that hasn't cleared yet; Stripe
  // sends checkout.session.async_payment_succeeded when it does.
  if (session.payment_status === "unpaid") return;

  const playerId = session.metadata?.playerId;
  const playerName = playerId ? await findPlayerName(playerId) : null;

  let description: string;
  if (!playerId) {
    description =
      "Paid outside the website's sign-up (for example, a Stripe payment link). No athlete profile was activated automatically, so check whether one needs to be.";
  } else if (session.mode === "subscription") {
    description = `Deposit for a monthly payment plan for ${playerName ?? "an athlete"}.`;
  } else {
    description = `Listing payment for ${playerName ?? "an athlete"}.`;
  }

  await queueNotice({
    ref: session.id,
    amountCents: session.amount_total ?? 0,
    payerName: session.customer_details?.name || "A customer",
    payerEmail: session.customer_details?.email || "",
    description,
    adminPath: playerId ? `/admin/players/${playerId}/edit` : "/admin/players",
  });
}

/**
 * Money that arrives without a checkout: monthly installments and invoices
 * sent by hand from Stripe.
 */
export async function notifyAdminOfInvoice(invoice: Stripe.Invoice) {
  // A subscription's first invoice is the deposit, already reported by its
  // checkout session.
  if (invoice.billing_reason === "subscription_create" || invoice.amount_paid <= 0) return;

  const subscription = invoice.parent?.subscription_details?.subscription;
  const subscriptionId = typeof subscription === "string" ? subscription : subscription?.id;
  const plan = subscriptionId
    ? await prisma.paymentPlanSubscription.findUnique({
        where: { stripeSubscriptionId: subscriptionId },
        select: { playerId: true },
      })
    : null;
  const playerName = plan ? await findPlayerName(plan.playerId) : null;

  await queueNotice({
    ref: invoice.id ?? "",
    amountCents: invoice.amount_paid,
    payerName: invoice.customer_name || "A customer",
    payerEmail: invoice.customer_email || "",
    description: plan
      ? `Monthly payment plan installment for ${playerName ?? "an athlete"}.`
      : "Payment of a Stripe invoice.",
    adminPath: plan ? "/admin/payment-plans" : "/admin/payments",
  });
}
