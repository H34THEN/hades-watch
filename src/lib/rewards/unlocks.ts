import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import {
  SIGILVEIN_RUNE_THEMES,
  resolveSigilveinRuneTheme,
  themeUnlockKeyToSlug,
  type SigilveinRuneTheme,
} from "@/lib/arcane-tools/sigilvein/themes";

export type HadesWatchRewardOption = {
  unlockType: "rune_theme" | "badge" | "avatar_item" | "arcane_tool_skin" | "title";
  unlockKey: string;
  displayName: string;
  description?: string;
  icon?: string;
  metadata?: Record<string, unknown>;
};

export type GrantRewardInput = {
  userId: string;
  unlockType: string;
  unlockKey: string;
  sourceType?: string;
  sourceId?: string;
  grantedById?: string;
  reason?: string;
  metadata?: Record<string, unknown>;
};

export async function getUnlockableRewards(activeOnly = true) {
  return prisma.unlockableReward.findMany({
    where: activeOnly ? { active: true } : undefined,
    orderBy: [{ category: "asc" }, { displayName: "asc" }],
  });
}

export async function getUserUnlocks(userId: string, unlockType?: string) {
  return prisma.userUnlock.findMany({
    where: {
      userId,
      revokedAt: null,
      ...(unlockType ? { unlockType } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserUnlockKeys(userId: string, unlockType?: string): Promise<string[]> {
  const rows = await getUserUnlocks(userId, unlockType);
  return rows.map((r) => r.unlockKey);
}

export async function userHasUnlock(
  userId: string,
  unlockType: string,
  unlockKey: string,
): Promise<boolean> {
  const row = await prisma.userUnlock.findFirst({
    where: { userId, unlockType, unlockKey, revokedAt: null },
  });
  return Boolean(row);
}

export async function userHasReward(userId: string, unlockKey: string): Promise<boolean> {
  const row = await prisma.userUnlock.findFirst({
    where: { userId, unlockKey, revokedAt: null },
  });
  return Boolean(row);
}

export async function grantRewardToUser(
  input: GrantRewardInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const reward = await prisma.unlockableReward.findUnique({
    where: { unlockKey: input.unlockKey },
  });
  if (!reward || !reward.active) {
    return { ok: false, error: "Unlockable reward not found or inactive." };
  }
  if (reward.unlockType !== input.unlockType) {
    return { ok: false, error: "Unlock type mismatch." };
  }

  await prisma.userUnlock.upsert({
    where: {
      userId_unlockType_unlockKey: {
        userId: input.userId,
        unlockType: input.unlockType,
        unlockKey: input.unlockKey,
      },
    },
    create: {
      userId: input.userId,
      unlockType: input.unlockType,
      unlockKey: input.unlockKey,
      sourceType: input.sourceType ?? null,
      sourceId: input.sourceId ?? null,
      grantedById: input.grantedById ?? null,
      reason: input.reason ?? null,
      metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : undefined,
    },
    update: {
      revokedAt: null,
      sourceType: input.sourceType ?? undefined,
      sourceId: input.sourceId ?? undefined,
      grantedById: input.grantedById ?? undefined,
      reason: input.reason ?? undefined,
      metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : undefined,
    },
  });

  return { ok: true };
}

export async function revokeRewardFromUser(
  userId: string,
  unlockType: string,
  unlockKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const existing = await prisma.userUnlock.findFirst({
    where: { userId, unlockType, unlockKey, revokedAt: null },
  });
  if (!existing) return { ok: false, error: "Unlock not found for user." };

  await prisma.userUnlock.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  return { ok: true };
}

export function getRewardOptions(): HadesWatchRewardOption[] {
  return SIGILVEIN_RUNE_THEMES.filter((t) => t.unlockCode && !t.placeholder).map((t) => ({
    unlockType: "rune_theme" as const,
    unlockKey: t.unlockCode!,
    displayName: t.displayName,
    description: t.description,
    metadata: { themeSlug: t.slug },
  }));
}

export function getSigilveinRuneThemeRewardOptions(): HadesWatchRewardOption[] {
  return getRewardOptions().filter((r) => r.unlockType === "rune_theme");
}

export async function getAvailableSigilveinRuneThemesForUser(
  userId?: string,
): Promise<SigilveinRuneTheme[]> {
  const unlockedKeys = userId ? await getUserUnlockKeys(userId, "rune_theme") : [];
  return SIGILVEIN_RUNE_THEMES.filter((theme) => {
    if (theme.availability === "default" || theme.availability === "public") return true;
    if (theme.availability === "unlockable" && theme.unlockCode) {
      return unlockedKeys.includes(theme.unlockCode);
    }
    return false;
  });
}

export async function getUserSigilveinThemeUnlockKeys(userId: string): Promise<string[]> {
  return getUserUnlockKeys(userId, "rune_theme");
}

export function resolveReadingThemeSlug(
  storedThemeSlug: string | null | undefined,
  userPreferredTheme: string,
  unlockedKeys: string[],
): string {
  if (storedThemeSlug) {
    return resolveSigilveinRuneTheme(storedThemeSlug, unlockedKeys);
  }
  return resolveSigilveinRuneTheme(userPreferredTheme, unlockedKeys);
}

export { themeUnlockKeyToSlug };
