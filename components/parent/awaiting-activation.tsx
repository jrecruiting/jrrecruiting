"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleNotch } from "@phosphor-icons/react/dist/ssr";

const CHECK_EVERY_MS = 4000;
const MAX_CHECKS = 45; // about three minutes

/** Shown after a payment until the profile is live. Re-checks on its own. */
export function AwaitingActivation({ firstName }: { firstName: string }) {
  const router = useRouter();
  const [checks, setChecks] = useState(0);
  const givenUp = checks >= MAX_CHECKS;

  useEffect(() => {
    if (givenUp) return;
    const timer = setTimeout(() => {
      router.refresh();
      setChecks((n) => n + 1);
    }, CHECK_EVERY_MS);
    return () => clearTimeout(timer);
  }, [checks, givenUp, router]);

  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg border border-gold/30 bg-gold/10 px-4 py-6 text-center"
    >
      {!givenUp && <CircleNotch className="h-8 w-8 animate-spin text-gold" aria-hidden />}
      <p className="font-heading text-lg font-bold">Payment received</p>
      {givenUp ? (
        <p className="text-sm text-muted-foreground">
          Activating {firstName}&apos;s profile is taking longer than usual. Please don&apos;t pay
          again. Email us at{" "}
          <a href="mailto:jrodriguez@jrrecruiting.com" className="underline underline-offset-2">
            jrodriguez@jrrecruiting.com
          </a>{" "}
          and we&apos;ll finish it for you.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          We&apos;re activating {firstName}&apos;s profile. This page updates by itself, and you
          don&apos;t need to pay again.
        </p>
      )}
    </div>
  );
}
