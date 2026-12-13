import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { dueStatus, nextYearLabel } from "@/lib/agreement";
import { formatLongDate } from "@/lib/format-date";
import { markYearPaid } from "@/actions/yearly-payments";

const STATUS_LABEL = {
  overdue: "Overdue",
  "due-soon": "Due soon",
  upcoming: "Upcoming",
} as const;

const STATUS_VARIANT = {
  overdue: "destructive",
  "due-soon": "default",
  upcoming: "secondary",
} as const;

/** "Year 2 of 2 due October 5, 2027" plus an Overdue / Due soon / Upcoming badge. */
export function YearlyDueSummary({
  agreementYears,
  agreementYearsPaid,
  nextYearDueAt,
}: {
  agreementYears: number;
  agreementYearsPaid: number;
  nextYearDueAt: Date | null;
}) {
  if (!nextYearDueAt || agreementYearsPaid >= agreementYears) {
    return (
      <span className="text-sm text-muted-foreground">
        All {agreementYears} years paid
      </span>
    );
  }
  const status = dueStatus(nextYearDueAt);
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm">
      <span>
        {nextYearLabel(agreementYearsPaid, agreementYears)} due{" "}
        <strong>{formatLongDate(nextYearDueAt)}</strong>
      </span>
      <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
    </span>
  );
}

/** Records that the next year was invoiced and paid, and moves the due date out a year. */
export function MarkYearPaidButton({
  playerId,
  agreementYears,
  agreementYearsPaid,
}: {
  playerId: string;
  agreementYears: number;
  agreementYearsPaid: number;
}) {
  if (agreementYearsPaid >= agreementYears) return null;
  const action = markYearPaid.bind(null, playerId, agreementYearsPaid);
  return (
    <form action={action}>
      <Button type="submit" size="sm" variant="outline" className="border-border/60">
        Mark year {agreementYearsPaid + 1} paid
      </Button>
    </form>
  );
}
