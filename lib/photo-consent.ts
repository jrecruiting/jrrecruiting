import { prisma } from "@/lib/prisma";

/**
 * True when an athlete has a photo that nobody has confirmed permission to
 * publish. The profile form enforces this now, but athletes saved before it
 * did still need asking before their listing goes live.
 */
export async function needsPhotoConsent(player: {
  id: string;
  primaryPhotoUrl: string | null;
  photoConsent: boolean;
}) {
  if (player.photoConsent) return false;
  if (player.primaryPhotoUrl) return true;
  const extraPhotos = await prisma.mediaAsset.count({ where: { playerId: player.id, type: "PHOTO" } });
  return extraPhotos > 0;
}
