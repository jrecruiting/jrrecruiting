"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentButton } from "@/components/parent/payment-button";
import { PaymentPlanOptions } from "@/components/parent/payment-plan-options";
import {
  isValidPromoCode,
  formatCents,
  priceForTier,
  fullPriceForTier,
  gradYearForTier,
  PROMO_ONE_TIME_CENTS,
  type PackageTier,
} from "@/lib/pricing";

export function PaymentOptions({
  playerId,
  tier,
  priceLabel,
  photoConsentName,
}: {
  playerId: string;
  tier: PackageTier;
  priceLabel: string;
  /** Athlete's first name, set only when their photo still needs permission. */
  photoConsentName?: string;
}) {
  const [photoAccepted, setPhotoAccepted] = useState(false);
  // undefined: nothing to ask. Otherwise whether the box is ticked.
  const photoConsent = photoConsentName ? photoAccepted : undefined;
  const [mode, setMode] = useState<"full" | "monthly">("full");
  const [promoExpanded, setPromoExpanded] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  function handleApplyPromo() {
    if (isValidPromoCode(promoInput, tier)) {
      setAppliedPromo(promoInput.trim());
      setPromoError(null);
    } else {
      setAppliedPromo(null);
      setPromoError("That code isn't valid for this athlete's package.");
    }
  }

  const displayPriceLabel = appliedPromo ? formatCents(PROMO_ONE_TIME_CENTS) : priceLabel;
  const { annualRateCents, totalCents } = priceForTier(tier);
  const fullCents = fullPriceForTier(tier);
  const savingsCents = fullCents - totalCents;
  // Freshman/Sophomore/Junior: an agreement for every remaining year, billed
  // one year at a time. The first year is what checkout charges today.
  const annual = tier.billedAnnually;
  const gradYear = gradYearForTier(tier);

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex w-fit items-center gap-[3px] rounded-lg bg-muted p-[3px]">
        <Button
          type="button"
          size="sm"
          variant={mode === "full" ? "default" : "ghost"}
          className={mode === "full" ? "" : "text-foreground/60 hover:text-foreground"}
          onClick={() => setMode("full")}
        >
          {annual ? "Early Sign-Up Price" : "Pay in Full"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === "monthly" ? "default" : "ghost"}
          className={mode === "monthly" ? "" : "text-foreground/60 hover:text-foreground"}
          onClick={() => setMode("monthly")}
        >
          Payment Plan
        </Button>
      </div>

      {tier.id === "senior" &&
        (promoExpanded || appliedPromo ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="promoCode" className="text-sm font-medium">
              Promo code
            </label>
            <div className="flex gap-2">
              <Input
                id="promoCode"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter code"
                className="max-w-[180px]"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleApplyPromo}>
                Apply
              </Button>
            </div>
            {appliedPromo && (
              <p className="text-sm text-gold">Promo applied &mdash; your price has been updated below.</p>
            )}
            {promoError && (
              <p role="alert" className="text-sm text-destructive">
                {promoError}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPromoExpanded(true)}
            className="w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Have a promo code?
          </button>
        ))}

      {photoConsentName && (
        <label className="flex items-start gap-2.5 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2.5 text-sm">
          <input
            type="checkbox"
            checked={photoAccepted}
            onChange={(e) => setPhotoAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--gold)]"
          />
          <span>
            I have the right to publish {photoConsentName}&apos;s photo, and I authorize J.R.
            Recruiting to use it on jrrecruiting.com. Please check this box to continue.
          </span>
        </label>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {mode === "full" ? (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Listing fee &mdash; {tier.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {annual ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm text-muted-foreground">
                        Year 1 of {tier.years} &middot; due today
                      </span>
                      <span className="font-heading text-2xl font-bold">{formatCents(annualRateCents)}</span>
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2.5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">Price locked for {tier.years} years</span>
                        <span className="font-semibold">{formatCents(annualRateCents)} per year</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">
                          {tier.years === 2 ? "Year 2" : `Years 2 to ${tier.years}`} ({formatCents(annualRateCents)}
                          {tier.years > 2 ? " each" : ""})
                        </span>
                        <span className="text-right font-semibold">
                          {tier.years === 2 ? "invoiced one year from today" : "invoiced once a year"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">Total if you stay all {tier.years} years</span>
                        <span className="font-semibold">
                          {formatCents(totalCents)} &middot;{" "}
                          <span className="text-gold">Save {formatCents(savingsCents)}</span>
                        </span>
                      </div>
                    </div>
                    <p className="text-right text-xs text-muted-foreground">
                      Covered through Class of {gradYear}. You can stop after any year and owe nothing further.
                    </p>
                  </div>
                ) : (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">One-time athlete profile listing</span>
                    <div className="flex items-baseline gap-2">
                      {savingsCents > 0 && !appliedPromo && (
                        <span className="text-sm text-muted-foreground line-through decoration-muted-foreground/50">
                          {formatCents(fullCents)}
                        </span>
                      )}
                      <span className="font-heading text-2xl font-bold">{displayPriceLabel}</span>
                    </div>
                  </div>
                  {savingsCents > 0 && !appliedPromo && (
                    <div className="flex items-center justify-end gap-2">
                      <span className="rounded-full bg-gold/10 px-2 py-0.5 text-xs font-bold text-gold">
                        Save {formatCents(savingsCents)}
                      </span>
                    </div>
                  )}
                  {tier.years > 1 && (
                    <p className="text-right text-xs text-muted-foreground">
                      {formatCents(annualRateCents)}/yr &middot; {tier.years} years covered, through
                      Class of {gradYear}
                    </p>
                  )}
                </div>
                )}
                <PaymentButton
                  playerId={playerId}
                  priceLabel={displayPriceLabel}
                  promoCode={appliedPromo ?? undefined}
                  agreementYears={annual ? tier.years : undefined}
                  annualLabel={formatCents(annualRateCents)}
                  photoConsent={photoConsent}
                />
              </CardContent>
            </Card>
          ) : (
            <PaymentPlanOptions
              playerId={playerId}
              tier={tier}
              promoCode={appliedPromo ?? undefined}
              photoConsent={photoConsent}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
