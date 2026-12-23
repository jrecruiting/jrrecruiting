import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

/**
 * True if this athlete has a finished Stripe checkout the webhook hasn't
 * recorded yet, so a parent who comes back right after paying isn't offered
 * the pay buttons, or charged twice.
 */
export async function hasUnrecordedPayment(playerId: string) {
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
