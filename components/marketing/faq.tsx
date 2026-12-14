import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/marketing/reveal";

const faqs = [
  {
    question: "How does J.R. Recruiting work?",
    answer:
      "Parents create a profile for their athlete (or our team can build one for you), including stats, measurables, and highlight video. Verified college coaches search and filter profiles by state, country, sport, gender, and grad year to find athletes that fit their program.",
  },
  {
    question: "Who can see my child's profile?",
    answer:
      "Only college coach accounts that have been manually reviewed and approved by our team can search and view full profiles. We don't publish direct contact information publicly.",
  },
  {
    question: "Can I add multiple kids to one account?",
    answer:
      "Yes. One parent account can manage profiles for as many siblings as you need, all from a single dashboard.",
  },
  {
    question: "How much does it cost to list an athlete?",
    answer:
      "Listing starts at $550 per year for athletes who sign up early in high school. Seniors, JUCO and transfer athletes pay $650 upfront, or $800 on a monthly payment plan. See our pricing page for the full breakdown.",
  },
  {
    question: "Will I know when a coach looks at my athlete's profile?",
    answer:
      "Yes. Parents see exactly when a college coach views their child's profile, in real time.",
  },
];

export function Faq() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6 sm:py-28">
      <Reveal className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div className="flex flex-col gap-3 text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            Questions
          </span>
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="max-w-xs text-sm text-muted-foreground">
            Straight answers on cost, privacy, and how search access actually
            works.
          </p>
        </div>
        <Accordion className="rounded-xl border border-border/60 bg-card/40 px-5">
          {faqs.map((faq, i) => (
            <AccordionItem key={faq.question} value={`item-${i}`}>
              <AccordionTrigger className="text-base">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
