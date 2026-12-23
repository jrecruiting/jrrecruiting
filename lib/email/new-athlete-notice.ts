import { prisma } from "@/lib/prisma";
import { ADMIN_EMAIL } from "@/lib/email/resend";
import { scheduleOutboxFlush } from "@/lib/email/send";

const PLAYER_TYPE_LABELS: Record<string, string> = { JUCO: "JUCO", TRANSFER: "Transfer" };

/** Tells the admin a parent added an athlete, so unpaid ones don't slip past. */
export async function notifyAdminOfNewAthlete(playerId: string) {
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    include: { parent: true, sports: { include: { sport: true } } },
  });
  if (!player?.parent) return;

  const details = [
    player.sports.map((s) => s.sport.name).join(", "),
    PLAYER_TYPE_LABELS[player.playerType] ?? (player.gradYear ? `Class of ${player.gradYear}` : ""),
  ]
    .filter(Boolean)
    .join(", ");

  await prisma.emailOutbox.create({
    data: {
      toEmail: ADMIN_EMAIL,
      templateKey: "admin-new-athlete",
      payload: {
        playerId,
        athleteName: `${player.firstName} ${player.lastName}`,
        details,
        parentName: player.parent.name,
        parentEmail: player.parent.email,
        parentCell: player.parent.cellPhone ?? "",
        athleteCell: player.cellPhone ?? "",
      },
    },
  });
  scheduleOutboxFlush();
}
