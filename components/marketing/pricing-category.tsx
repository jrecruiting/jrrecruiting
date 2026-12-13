"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { OneTimePricingGrid } from "@/components/marketing/one-time-pricing-grid";
import { SubscriptionPlans } from "@/components/marketing/subscription-plans";
import type { PackageTier } from "@/lib/pricing";

export function PricingCategory({
  tiers,
  showGradYear,
  bestValueId,
}: {
  tiers: PackageTier[];
  showGradYear: boolean;
  bestValueId?: string;
}) {
  const [mode, setMode] = useState<"full" | "monthly">("full");
  // High School packages are the Early Sign-Up Price (multi-year agreements
  // at a locked-in yearly rate); JUCO/Transfer are a single flat payment.
  const hasMultiYear = tiers.some((t) => t.billedAnnually);

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="inline-flex w-fit items-center gap-[3px] rounded-lg bg-muted p-[3px]">
        <Button
          type="button"
          size="sm"
          variant={mode === "full" ? "default" : "ghost"}
          className={mode === "full" ? "" : "text-foreground/60 hover:text-foreground"}
          onClick={() => setMode("full")}
        >
          {hasMultiYear ? "Early Sign-Up Price" : "Pay in Full"}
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

      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {mode === "full" ? (
              <>
                <OneTimePricingGrid tiers={tiers} showGradYear={showGradYear} bestValueId={bestValueId} />
                {hasMultiYear && (
                  <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-muted-foreground">
                    Freshman, Sophomore and Junior packages lock in the Early Sign-Up Price for
                    every year of the package. You pay the first year at sign-up, and each
                    following year is invoiced on its anniversary. You can stop after any year
                    and owe nothing further. Totals show the saving if you stay all years.
                  </p>
                )}
                {showGradYear && (
                  <p className="mx-auto mt-4 max-w-2xl text-center text-xs text-muted-foreground">
                    Package is selected automatically based on your athlete&apos;s
                    graduation year when you complete their profile.
                  </p>
                )}
              </>
            ) : (
              <>
                <SubscriptionPlans tiers={tiers} showGradYear={showGradYear} />
                <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-muted-foreground">
                  Payment plans pay the full listing rate over time and don&apos;t
                  include the Early Sign-Up Price. Billing stops automatically
                  once the balance is paid off.
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
