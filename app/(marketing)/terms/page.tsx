import type { Metadata } from "next";
import { PACKAGE_TIERS, BASE_ANNUAL_RATE_CENTS, formatCents, priceForTier, fullPriceForTier } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms and conditions for using J.R. Recruiting.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <div className="mb-12">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
          Legal
        </span>
        <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">
          Terms of Service
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground/90">
        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">1. Acceptance of terms</h2>
          <p>
            By creating an account or using J.R. Recruiting (the &quot;Service&quot;),
            you agree to these Terms of Service. If you do not agree, please
            do not use the Service.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">2. Description of the Service</h2>
          <p>
            J.R. Recruiting is a platform that lets parents and administrators
            create searchable athlete recruiting profiles, and lets verified
            college coaches search and view those profiles. We do not
            guarantee that any profile will result in recruitment, a
            scholarship offer, or contact from a coach.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">3. Accounts and eligibility</h2>
          <p>
            Parent and admin accounts create and manage athlete profiles on
            behalf of the athlete. By submitting a profile for a minor, you
            confirm that you are that athlete&apos;s parent or legal guardian,
            or are otherwise authorized to act on their behalf, and that the
            information and media you submit is accurate and that you have
            the right to publish it.
          </p>
          <p>
            Coach accounts are subject to manual verification before full
            profile details are unlocked. We may reject or revoke coach
            access at our discretion.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">4. Payment and listing fees</h2>
          <p>
            Listing an athlete profile requires payment of the applicable
            listing fee, multi-year package, or payment plan shown at checkout. Payments are
            processed securely by Stripe; we do not store your full card
            details. Fees are generally non-refundable once a profile is
            published, except where required by law or at our discretion. If
            you believe there is a mistake on the fee that was charged,
            please let us know and we will look into it to determine the
            possibility of a refund.
          </p>
        </section>

        <section id="multi-year-agreement" className="flex scroll-mt-24 flex-col gap-3">
          <h2 className="font-heading text-lg font-semibold text-foreground">5. Multi-year packages (Early Sign-Up Price)</h2>
          <p>
            This section applies when a parent or legal guardian (&quot;you&quot;)
            signs up an athlete for a Freshman Launch, Sophomore Rise, or Junior
            Push listing package at the Early Sign-Up Price on our website. It
            does not apply to the Senior Signing, JUCO, or Transfer packages, or
            to monthly payment plans.
          </p>

          <div className="overflow-x-auto rounded-lg border border-border/60">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-semibold">Package</th>
                  <th className="px-3 py-2 font-semibold">Years</th>
                  <th className="px-3 py-2 font-semibold">Price per year</th>
                  <th className="px-3 py-2 font-semibold">Total if all years</th>
                  <th className="px-3 py-2 font-semibold">Full-rate comparison</th>
                </tr>
              </thead>
              <tbody>
                {PACKAGE_TIERS.filter((t) => t.billedAnnually).map((t) => (
                  <tr key={t.id} className="border-t border-border/60">
                    <td className="px-3 py-2 font-medium text-foreground">{t.name}</td>
                    <td className="px-3 py-2">{t.years}</td>
                    <td className="px-3 py-2">{formatCents(t.annualRateCents)}</td>
                    <td className="px-3 py-2">{formatCents(priceForTier(t).totalCents)}</td>
                    <td className="px-3 py-2">{formatCents(fullPriceForTier(t))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The full-rate comparison is our standard listing rate of{" "}
            {formatCents(BASE_ANNUAL_RATE_CENTS)}{" "}per year multiplied by the
            number of years. The package is chosen from the athlete&apos;s
            graduation year when you sign up.
          </p>

          <p>
            <span className="font-semibold text-foreground">Locked price. </span>
            By accepting, you lock in the price per year shown above for each
            year of the package. That price does not change for this athlete as
            long as you continue the listing year by year, even if our prices
            change later. A later change to the athlete&apos;s recorded
            graduation year does not change the number of years or the price you
            already agreed to unless we both agree in writing.
          </p>
          <p>
            <span className="font-semibold text-foreground">How and when you pay. </span>
            You pay Year 1 at checkout. Each later year is invoiced separately
            and is due on the same date as the previous year&apos;s payment, one
            year later. For example, if Year 1 is paid on October 5, Year 2 is
            due October 5 of the following year. We email each invoice to the
            address on your account 14 days before the due date. You are not charged
            automatically for later years, and we do not store your card
            details.
          </p>
          <p>
            <span className="font-semibold text-foreground">What you receive. </span>
            For each paid year, the athlete&apos;s profile is listed and
            searchable by verified college coaches, with the outreach and film
            editing described on our pricing page when you signed up.
          </p>
          <p>
            <span className="font-semibold text-foreground">What you are agreeing to. </span>
            By ticking the agreement box at checkout, you confirm that you are
            the athlete&apos;s parent or legal guardian and that you have read
            these terms. You understand that the package covers the number of
            years shown above, that Year 1 is due now, and that each later year
            is due on its anniversary at the locked price. You are not required
            to pay a later year, and you may stop at any time as described
            below. The date and time you accepted are recorded.
          </p>
          <p>
            <span className="font-semibold text-foreground">Stopping. </span>
            You may stop after Year 1, or after any later year, and you owe
            nothing for the years you do not pay. Stopping simply means we do
            not renew the listing for the next year. Years already paid are
            generally non-refundable once the profile is published, except where
            required by law or at our discretion, as stated in Section 4.
          </p>
          <p>
            <span className="font-semibold text-foreground">Late or unpaid years. </span>
            There is no late fee. If a later year is not paid within 14 days
            after its due date, we will hide the athlete&apos;s profile from
            coaches until the invoice is paid. We will email you before we do
            this. Paying the overdue invoice restores the listing and your
            locked price.
          </p>
          <p>
            <span className="font-semibold text-foreground">No guarantees. </span>
            J.R. Recruiting provides exposure and outreach. We do not guarantee
            any recruiting offer, scholarship, roster spot, or other result.
          </p>
          <p>
            <span className="font-semibold text-foreground">Changes and governing law. </span>
            We may update these terms for future sign-ups. Changes will not
            increase the price per year or the number of years for a package you
            have already accepted. This section is governed by the laws of the
            State of California. Questions or notices can be sent to{" "}
            <a href="mailto:jrodriguez@jrrecruiting.com" className="text-gold hover:underline">
              jrodriguez@jrrecruiting.com
            </a>
            .
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">6. Your content</h2>
          <p>
            You retain ownership of the photos, video links, stats, and other
            content you submit (&quot;Your Content&quot;). By submitting Your
            Content, you grant us a license to display it on the Service to
            verified coaches for the purpose of recruiting. You&apos;re
            responsible for making sure Your Content doesn&apos;t violate
            anyone else&apos;s rights. See our Content Removal page if you
            need something taken down.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">7. Prohibited conduct</h2>
          <ul className="list-disc pl-5">
            <li>Submitting false or misleading athlete information</li>
            <li>Impersonating another person or organization</li>
            <li>Attempting to access profiles or accounts you&apos;re not authorized to view</li>
            <li>Using the Service to harass, contact, or solicit minors outside its intended recruiting purpose</li>
            <li>Scraping, reselling, or redistributing profile data</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">8. Termination</h2>
          <p>
            We may suspend or terminate access to the Service for any account
            that violates these terms. You may stop using the Service at any
            time.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">9. Disclaimer and limitation of liability</h2>
          <p>
            The Service is provided &quot;as is.&quot; We make no guarantees
            about recruiting outcomes, coach responses, or scholarship
            opportunities. To the fullest extent permitted by law, J.R.
            Recruiting is not liable for indirect or consequential damages
            arising from use of the Service.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">10. Changes to these terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the
            Service after changes take effect means you accept the updated
            terms.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">11. Contact</h2>
          <p>
            Questions about these terms? Reach us at{" "}
            <a href="mailto:jrodriguez@jrrecruiting.com" className="text-gold hover:underline">
              jrodriguez@jrrecruiting.com
            </a>{" "}
            or through our{" "}
            <a href="/contact" className="text-gold hover:underline">
              contact page
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
