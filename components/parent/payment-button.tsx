"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createListingCheckoutSession } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { LockSimple } from "@phosphor-icons/react/dist/ssr";

export function PaymentButton({
  playerId,
  priceLabel,
  promoCode,
  agreementYears,
  annualLabel,
  photoConsent,
}: {
  playerId: string;
  priceLabel: string;
  promoCode?: string;
  /** Set for multi-year packages: the parent must accept the multi-year terms first. */
  agreementYears?: number;
  /** Per-year price, e.g. "$650" -- shown in the agreement checkbox. */
  annualLabel?: string;
  /** Set only when the athlete's photo needs permission: is the box ticked? */
  photoConsent?: boolean;
}) {
  const boundAction = createListingCheckoutSession.bind(null, playerId);
  const [state, formAction, isPending] = useActionState(boundAction, undefined);
  const [accepted, setAccepted] = useState(false);
  const needsAgreement = agreementYears != null;

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {promoCode && <input type="hidden" name="promoCode" value={promoCode} />}
      {photoConsent && <input type="hidden" name="photoConsentAccepted" value="on" />}
      {needsAgreement && (
        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            name="agreementAccepted"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--gold)]"
          />
          <span className="text-muted-foreground">
            I understand this package covers {agreementYears} years at {annualLabel} per year, with each later year
            invoiced on its anniversary. I may stop at any time and owe nothing for years I do not pay. I agree to
            the{" "}
            <Link
              href="/terms#multi-year-agreement"
              target="_blank"
              className="text-foreground underline underline-offset-2"
            >
              multi-year terms
            </Link>
            .
          </span>
        </label>
      )}
      <Button
        type="submit"
        disabled={isPending || (needsAgreement && !accepted) || photoConsent === false}
        className="bg-gold text-gold-foreground hover:bg-gold/90"
      >
        {isPending
          ? "Redirecting to checkout..."
          : needsAgreement
            ? `Pay ${priceLabel} today & Publish`
            : `Pay ${priceLabel} & Publish`}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <LockSimple className="h-3 w-3" aria-hidden />
        Secure checkout via Stripe &mdash; we never see or store your card details.
      </p>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
