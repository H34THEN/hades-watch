import { createMmoFieldLog } from "@/lib/mmo/text-mmo-rewards";
import { prisma } from "@/lib/prisma";

export const PROFILE_WORLD_REVALIDATE_PATHS = [
  "/profile/world",
  "/profile/relic-zone",
  "/profile",
  "/profile/dossier",
  "/profile/dossier/history",
  "/mmo/field-log",
] as const;

async function getPlayerLabel(userId: string): Promise<string> {
  const character = await prisma.character.findUnique({
    where: { userId },
    select: { callsign: true },
  });
  if (character?.callsign) return character.callsign;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true },
  });
  return user?.name ?? user?.email.split("@")[0] ?? "operative";
}

export async function recordMissionCompletionFieldLog(input: {
  userId: string;
  missionTitle: string;
  characterId?: string | null;
}): Promise<void> {
  const player = await getPlayerLabel(input.userId);
  await createMmoFieldLog({
    userId: input.userId,
    characterId: input.characterId ?? null,
    message: `${player} completed ${input.missionTitle}.`,
    visibility: "approved_users",
  });
}

export async function recordMissionSubmissionFieldLog(input: {
  userId: string;
  missionTitle: string;
  characterId?: string | null;
  approved: boolean;
}): Promise<void> {
  const player = await getPlayerLabel(input.userId);
  const message = input.approved
    ? `${player} filed a mission record with the Dead Index: ${input.missionTitle}.`
    : `${player} submitted a field mission for review: ${input.missionTitle}.`;
  await createMmoFieldLog({
    userId: input.userId,
    characterId: input.characterId ?? null,
    message,
    visibility: input.approved ? "approved_users" : "private",
  });
}
