import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Eye, EyeSlash } from "@phosphor-icons/react/dist/ssr";
import { playerTypeLabel } from "@/lib/player-types";
import { ProjectionQuickSelect } from "@/components/admin/projection-quick-select";
import { setPlayerHiddenAdmin } from "@/actions/players";
import { YearlyDueSummary } from "@/components/admin/yearly-payment-status";

const statusVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  ACTIVE: "default",
  DRAFT: "secondary",
  PENDING_PAYMENT: "outline",
  INACTIVE: "outline",
  EXPIRED: "destructive",
};

export default async function AdminPlayersPage() {
  const players = await prisma.player.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      // Stable order so rows don't shuffle between renders while quick-editing
      // projections for a multi-sport player.
      sports: { include: { sport: true }, orderBy: [{ isPrimary: "desc" }, { sportId: "asc" }] },
      _count: { select: { profileViews: true, parentViews: true } },
    },
    take: 100,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold tracking-tight">Players</h1>
        <Button nativeButton={false} render={<Link href="/admin/players/new" />}>
          <Plus className="h-4 w-4" weight="bold" aria-hidden />
          Add Player
        </Button>
      </div>

      <div className="rounded-lg border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Sport</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Grad Year</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Coach Views</TableHead>
              <TableHead>Parent Visits</TableHead>
              <TableHead className="text-right">Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="py-10 text-center text-muted-foreground">
                  No players yet. Add the first profile to get started.
                </TableCell>
              </TableRow>
            )}
            {players.map((player) => (
              <TableRow key={player.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/players/${player.id}/edit`}
                    className="hover:underline"
                  >
                    {player.firstName} {player.lastName}
                  </Link>
                </TableCell>
                <TableCell>
                  {player.sports.length === 0 ? (
                    "—"
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {player.sports.map((s) => (
                        <div key={s.id} className="flex items-center gap-2">
                          <span className="whitespace-nowrap text-sm">{s.sport.name}</span>
                          <ProjectionQuickSelect
                            playerId={player.id}
                            sportId={s.sportId}
                            sportName={s.sport.name}
                            projections={s.projections}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </TableCell>
                <TableCell>{playerTypeLabel(player.playerType)}</TableCell>
                <TableCell>{player.gender === "MALE" ? "Boy" : "Girl"}</TableCell>
                <TableCell>
                  {[player.city, player.state, player.country].filter(Boolean).join(", ")}
                </TableCell>
                <TableCell>{player.gradYear ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={statusVariant[player.listingStatus] ?? "outline"}>
                      {player.listingStatus.replace("_", " ")}
                    </Badge>
                    {player.listingStatus === "ACTIVE" && (
                      <form action={setPlayerHiddenAdmin.bind(null, player.id, true)}>
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          title="Hide from coaches"
                          aria-label="Hide from coaches"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                        </Button>
                      </form>
                    )}
                    {player.listingStatus === "INACTIVE" && (
                      <form action={setPlayerHiddenAdmin.bind(null, player.id, false)}>
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          title="Unhide (restore visibility)"
                          aria-label="Unhide (restore visibility)"
                        >
                          <EyeSlash className="h-3.5 w-3.5" aria-hidden />
                        </Button>
                      </form>
                    )}
                  </div>
                  {player.agreementYears != null &&
                    player.nextYearDueAt &&
                    player.agreementYearsPaid < player.agreementYears && (
                      <div className="mt-1.5">
                        <YearlyDueSummary
                          agreementYears={player.agreementYears}
                          agreementYearsPaid={player.agreementYearsPaid}
                          nextYearDueAt={player.nextYearDueAt}
                        />
                      </div>
                    )}
                </TableCell>
                <TableCell>
                  {player._count.profileViews > 0 ? (
                    <Link
                      href={`/admin/profile-views?playerId=${player.id}`}
                      className="text-gold hover:underline"
                    >
                      {player._count.profileViews}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell>
                  {player._count.parentViews > 0 ? (
                    <Link
                      href={`/admin/parent-views?playerId=${player.id}`}
                      className="text-gold hover:underline"
                    >
                      {player._count.parentViews}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {player.isAdminAuthored ? "Admin" : "Parent"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
