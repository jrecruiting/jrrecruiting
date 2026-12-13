"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { addYears } from "@/lib/agreement";

/**
 * The admin invoices the later years of a multi-year agreement by hand;
 * this records that one of them has been paid. It moves the "next year due"
 * date forward one year from the date that was due (so the anniversary
 * stays put even if the payment arrived late), and clears it after the
 * final year.
 *
 * `expectedPaid` is how many years the page showed as paid when it
 * rendered. The update only applies if that still matches the row, so a
 * double-click or a stale second tab can't mark two years paid by accident.
 */
export async function markYearPaid(playerId: string, expectedPaid: number) {
  await requireRole("ADMIN");

  const player = await prisma.player.findUnique({
    where: { id: playerId },
    select: { agreementYears: true, agreementYearsPaid: true, nextYearDueAt: true },
  });
  if (
    !player ||
    player.agreementYears == null ||
    player.agreementYearsPaid !== expectedPaid ||
    player.agreementYearsPaid >= player.agreementYears
  ) {
    revalidatePath("/admin/yearly-payments");
    return;
  }

  const paid = player.agreementYearsPaid + 1;
  const complete = paid >= player.agreementYears;

  await prisma.player.updateMany({
    // Same guard again at write time, in case a second request slipped in
    // between the read above and this update.
    where: { id: playerId, agreementYearsPaid: expectedPaid },
    data: {
      agreementYearsPaid: paid,
      nextYearDueAt: complete || !player.nextYearDueAt ? null : addYears(player.nextYearDueAt, 1),
    },
  });

  revalidatePath("/admin/yearly-payments");
  revalidatePath("/admin/players");
  revalidatePath(`/admin/players/${playerId}/edit`);
  revalidatePath("/admin");
}
