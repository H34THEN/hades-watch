import { prisma } from "@/lib/prisma";

export type DiscovererPublicDisplay = {
  userId: string;
  displayName: string;
  profileHref: string | null;
};

export async function getDiscovererPublicDisplay(userId: string): Promise<DiscovererPublicDisplay> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      character: { select: { callsign: true, isPublic: true } },
    },
  });

  if (!user) {
    return { userId, displayName: "Unknown discoverer", profileHref: null };
  }

  const callsign = user.character?.callsign;
  const isPublic = user.character?.isPublic ?? false;
  const displayName = callsign ?? user.name ?? "Underwatch operative";

  return {
    userId,
    displayName,
    profileHref: callsign && isPublic ? `/profile/${callsign}` : null,
  };
}
