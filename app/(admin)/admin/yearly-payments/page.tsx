import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCents, PACKAGE_TIERS } from "@/lib/pricing";
import { formatPacificDate } from "@/lib/format-date";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MarkYearPaidButton,
  YearlyDueSummary,
} from "@/components/admin/yearly-payment-status";

// Always read fresh: "Mark paid" has to show its result immediately, and the
// Overdue / Due soon badges depend on today's date.
export const dynamic = "force-dynamic";

export default async function AdminYearlyPaymentsPage() {
  const players = await prisma.player.findMany({
    where: { agreementYears: { not: null } },
    // Soonest due first; finished agreements (no due date) sink to the bottom.
    orderBy: [{ nextYearDueAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
    include: { parent: { select: { email: true } } },
    take: 200,
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold tracking-tight">Yearly Payments</h1>
      <p className="text-sm text-muted-foreground">
        Freshman, Sophomore and Junior packages lock in a yearly price for every year of the package,
        paid one year at a time. Parents can stop after any year and owe nothing further. The first year is paid at checkout; you invoice each later year yourself when it
        comes due, then click <strong>Mark year paid</strong> here to move the due date out a
        year. Only athletes who signed up through the website after this feature launched
        appear here.
      </p>

      <div className="rounded-lg border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Player</TableHead>
              <TableHead>Parent</TableHead>
              <TableHead>Package</TableHead>
              <TableHead>Next year</TableHead>
              <TableHead>Signed up</TableHead>
              <TableHead className="text-right">&nbsp;</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No multi-year sign-ups yet.
                </TableCell>
              </TableRow>
            )}
            {players.map((player) => {
              const years = player.agreementYears!;
              return (
                <TableRow key={player.id}>
                  <TableCell className="font-medium">
                    <Link href={`/admin/players/${player.id}/edit`} className="hover:underline">
                      {player.firstName} {player.lastName}
                    </Link>
                  </TableCell>
                  <TableCell>{player.parent?.email ?? "—"}</TableCell>
                  <TableCell>
                    {years} years &middot; {formatCents(
                      player.agreementAnnualCents ??
                        PACKAGE_TIERS.find((t) => t.years === years)?.annualRateCents ??
                        0
                    )}/yr
                    <p className="text-xs text-muted-foreground">
                      {player.agreementYearsPaid} of {years} paid
                    </p>
                  </TableCell>
                  <TableCell>
                    <YearlyDueSummary
                      agreementYears={years}
                      agreementYearsPaid={player.agreementYearsPaid}
                      nextYearDueAt={player.nextYearDueAt}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {player.agreementAcceptedAt ? formatPacificDate(player.agreementAcceptedAt) : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      <MarkYearPaidButton
                        playerId={player.id}
                        agreementYears={years}
                        agreementYearsPaid={player.agreementYearsPaid}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
