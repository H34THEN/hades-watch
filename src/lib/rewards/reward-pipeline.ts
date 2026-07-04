import type {
  RewardGrantStatus,
  RewardMappingRewardType,
  RewardSourceType,
} from "@/generated/prisma/client";
import { recordReputationEvent } from "@/lib/community/reputation";
import type { RewardGrantSummary } from "@/lib/rewards/reward-grant-types";
import {
  grantBadgeBySlug,
  grantLootBySlug,
  grantLoreUnlockBySlug,
} from "@/lib/mmo/text-mmo-rewards";
import { prisma } from "@/lib/prisma";

async function resolveRewardTitle(
  rewardType: RewardMappingRewardType,
  rewardSlug: string,
): Promise<string> {
  switch (rewardType) {
    case "badge": {
      const b = await prisma.badge.findUnique({ where: { slug: rewardSlug }, select: { name: true } });
      return b?.name ?? rewardSlug;
    }
    case "title": {
      const t = await prisma.playerTitle.findUnique({ where: { slug: rewardSlug }, select: { title: true } });
      return t?.title ?? rewardSlug;
    }
    case "loot":
    case "relic":
    case "profile_cosmetic": {
      const l = await prisma.mmoLoot.findUnique({ where: { slug: rewardSlug }, select: { name: true } });
      return l?.name ?? rewardSlug;
    }
    case "avatar_unlock": {
      const a = await prisma.avatarUnlockAsset.findUnique({ where: { slug: rewardSlug }, select: { name: true } });
      return a?.name ?? rewardSlug;
    }
    case "lore_unlock": {
      const l = await prisma.mmoLoreUnlock.findUnique({ where: { slug: rewardSlug }, select: { title: true } });
      return l?.title ?? rewardSlug;
    }
    case "reputation":
      return `+${rewardSlug} reputation`;
    default:
      return rewardSlug;
  }
}

async function executeGrant(
  userId: string,
  rewardType: RewardMappingRewardType,
  rewardSlug: string,
  sourceSlug: string,
  characterId?: string | null,
  reputationPoints?: number,
): Promise<boolean> {
  switch (rewardType) {
    case "badge":
      return grantBadgeBySlug(userId, rewardSlug, sourceSlug);
    case "loot":
    case "relic":
    case "profile_cosmetic":
      return grantLootBySlug(userId, rewardSlug, "reward_mapping", sourceSlug, characterId);
    case "avatar_unlock": {
      const asset = await prisma.avatarUnlockAsset.findUnique({ where: { slug: rewardSlug } });
      if (!asset) return false;
      const existing = await prisma.userAvatarUnlock.findUnique({
        where: { userId_assetId: { userId, assetId: asset.id } },
      });
      if (existing && !existing.revoked) return false;
      await prisma.userAvatarUnlock.upsert({
        where: { userId_assetId: { userId, assetId: asset.id } },
        create: {
          userId,
          assetId: asset.id,
          sourceType: "reward_mapping",
          sourceSlug,
          revoked: false,
        },
        update: { revoked: false, revokedAt: null, sourceType: "reward_mapping", sourceSlug },
      });
      return true;
    }
    case "title": {
      const title = await prisma.playerTitle.findUnique({ where: { slug: rewardSlug } });
      if (!title) return false;
      const existing = await prisma.playerTitleGrant.findUnique({
        where: { userId_titleId: { userId, titleId: title.id } },
      });
      if (existing && !existing.revoked) return false;
      await prisma.playerTitleGrant.upsert({
        where: { userId_titleId: { userId, titleId: title.id } },
        create: {
          userId,
          titleId: title.id,
          sourceType: "reward_mapping",
          sourceSlug,
          revoked: false,
        },
        update: { revoked: false, revokedAt: null },
      });
      return true;
    }
    case "lore_unlock":
      return grantLoreUnlockBySlug(userId, rewardSlug, "reward_mapping", sourceSlug);
    case "reputation": {
      if (!reputationPoints || reputationPoints <= 0) return false;
      const category = rewardSlug as Parameters<typeof recordReputationEvent>[0]["category"];
      await recordReputationEvent({
        userId,
        category,
        points: reputationPoints,
        reason: `Reward: ${sourceSlug}`,
        sourceType: "reward_mapping",
        sourceId: sourceSlug,
      });
      return true;
    }
    default:
      return false;
  }
}

async function upsertRewardGrant(input: {
  userId: string;
  characterId?: string | null;
  rewardSlug: string;
  rewardType: RewardMappingRewardType;
  sourceType: RewardSourceType;
  sourceId?: string | null;
  sourceSlug: string;
  status: RewardGrantStatus;
  reviewedById?: string | null;
}): Promise<RewardGrantSummary> {
  const title = await resolveRewardTitle(input.rewardType, input.rewardSlug);
  const grantedAt = input.status === "GRANTED" ? new Date() : null;

  const grant = await prisma.rewardGrant.upsert({
    where: {
      userId_sourceType_sourceSlug_rewardType_rewardSlug: {
        userId: input.userId,
        sourceType: input.sourceType,
        sourceSlug: input.sourceSlug,
        rewardType: input.rewardType,
        rewardSlug: input.rewardSlug,
      },
    },
    create: {
      userId: input.userId,
      characterId: input.characterId ?? null,
      rewardSlug: input.rewardSlug,
      rewardType: input.rewardType,
      sourceType: input.sourceType,
      sourceId: input.sourceId ?? null,
      sourceSlug: input.sourceSlug,
      status: input.status,
      grantedAt,
      reviewedById: input.reviewedById ?? null,
    },
    update: {
      status: input.status,
      grantedAt: input.status === "GRANTED" ? grantedAt : undefined,
      reviewedById: input.reviewedById ?? undefined,
      updatedAt: new Date(),
    },
  });

  return {
    id: grant.id,
    rewardSlug: grant.rewardSlug,
    rewardType: grant.rewardType,
    title,
    status: grant.status,
  };
}

export async function recordInlineRewardGrant(input: {
  userId: string;
  characterId?: string | null;
  rewardType: RewardMappingRewardType;
  rewardSlug: string;
  sourceType: RewardSourceType;
  sourceSlug: string;
  sourceId?: string | null;
  granted: boolean;
  pendingReview?: boolean;
}): Promise<RewardGrantSummary> {
  const status: RewardGrantStatus = input.pendingReview
    ? "PENDING_REVIEW"
    : input.granted
      ? "GRANTED"
      : "DUPLICATE_SKIPPED";
  return upsertRewardGrant({ ...input, status });
}

export async function processSourceRewards(input: {
  userId: string;
  characterId?: string | null;
  sourceType: RewardSourceType;
  sourceSlug: string;
  sourceId?: string | null;
  reviewApproved: boolean;
  reviewerId?: string | null;
  reputationPoints?: number;
}): Promise<RewardGrantSummary[]> {
  const mappings = await prisma.rewardMapping.findMany({
    where: {
      sourceType: input.sourceType,
      sourceSlug: input.sourceSlug,
      isActive: true,
    },
  });

  const results: RewardGrantSummary[] = [];

  for (const mapping of mappings) {
    const needsReview = mapping.reviewRequired && !input.reviewApproved;

    if (needsReview) {
      results.push(
        await upsertRewardGrant({
          userId: input.userId,
          characterId: input.characterId,
          rewardSlug: mapping.rewardSlug,
          rewardType: mapping.rewardType,
          sourceType: input.sourceType,
          sourceId: input.sourceId,
          sourceSlug: input.sourceSlug,
          status: "PENDING_REVIEW",
        }),
      );
      continue;
    }

    const granted = await executeGrant(
      input.userId,
      mapping.rewardType,
      mapping.rewardSlug,
      input.sourceSlug,
      input.characterId,
      mapping.rewardType === "reputation" ? (input.reputationPoints ?? mapping.quantity) : undefined,
    );

    results.push(
      await upsertRewardGrant({
        userId: input.userId,
        characterId: input.characterId,
        rewardSlug: mapping.rewardSlug,
        rewardType: mapping.rewardType,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        sourceSlug: input.sourceSlug,
        status: granted ? "GRANTED" : "DUPLICATE_SKIPPED",
        reviewedById: input.reviewerId,
      }),
    );
  }

  return results;
}

export async function approvePendingRewardGrants(input: {
  userId: string;
  sourceType: RewardSourceType;
  sourceSlug: string;
  reviewerId?: string | null;
  characterId?: string | null;
}): Promise<RewardGrantSummary[]> {
  const pending = await prisma.rewardGrant.findMany({
    where: {
      userId: input.userId,
      sourceType: input.sourceType,
      sourceSlug: input.sourceSlug,
      status: "PENDING_REVIEW",
    },
  });

  const results: RewardGrantSummary[] = [];
  for (const grant of pending) {
    const ok = await executeGrant(
      input.userId,
      grant.rewardType,
      grant.rewardSlug,
      input.sourceSlug,
      input.characterId,
    );
    results.push(
      await upsertRewardGrant({
        userId: input.userId,
        characterId: input.characterId,
        rewardSlug: grant.rewardSlug,
        rewardType: grant.rewardType,
        sourceType: input.sourceType,
        sourceSlug: input.sourceSlug,
        status: ok ? "GRANTED" : "DUPLICATE_SKIPPED",
        reviewedById: input.reviewerId,
      }),
    );
  }
  return results;
}

export async function getRecentRewardGrants(userId: string, limit = 20): Promise<RewardGrantSummary[]> {
  const grants = await prisma.rewardGrant.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return Promise.all(
    grants.map(async (g) => ({
      id: g.id,
      rewardSlug: g.rewardSlug,
      rewardType: g.rewardType,
      title: await resolveRewardTitle(g.rewardType, g.rewardSlug),
      status: g.status,
    })),
  );
}

export async function grantPendingRewardGrantById(
  grantId: string,
  reviewerId: string,
): Promise<{ ok: true; summary: RewardGrantSummary } | { ok: false; error: string }> {
  const grant = await prisma.rewardGrant.findUnique({ where: { id: grantId } });
  if (!grant) return { ok: false, error: "Reward grant not found." };
  if (grant.status !== "PENDING_REVIEW") {
    return { ok: false, error: "Signal already handled. Refreshing relay." };
  }

  const granted = await executeGrant(
    grant.userId,
    grant.rewardType,
    grant.rewardSlug,
    grant.sourceSlug,
    grant.characterId,
  );

  const summary = await upsertRewardGrant({
    userId: grant.userId,
    characterId: grant.characterId,
    rewardSlug: grant.rewardSlug,
    rewardType: grant.rewardType,
    sourceType: grant.sourceType,
    sourceId: grant.sourceId,
    sourceSlug: grant.sourceSlug,
    status: granted ? "GRANTED" : "DUPLICATE_SKIPPED",
    reviewedById: reviewerId,
  });

  return { ok: true, summary };
}

export async function revokeRewardGrantById(
  grantId: string,
  reviewerId: string,
  note?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const grant = await prisma.rewardGrant.findUnique({ where: { id: grantId } });
  if (!grant) return { ok: false, error: "Reward grant not found." };
  if (grant.status === "REVOKED") {
    return { ok: false, error: "Signal already handled. Refreshing relay." };
  }

  await prisma.rewardGrant.update({
    where: { id: grantId },
    data: {
      status: "REVOKED",
      reviewedById: reviewerId,
      reviewNote: note?.slice(0, 500) ?? null,
      updatedAt: new Date(),
    },
  });

  return { ok: true };
}

export async function deferRewardGrantById(
  grantId: string,
  reviewerId: string,
  note?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const grant = await prisma.rewardGrant.findUnique({ where: { id: grantId } });
  if (!grant) return { ok: false, error: "Reward grant not found." };
  if (grant.status === "DEFERRED" || grant.status === "GRANTED") {
    return { ok: false, error: "Signal already handled. Refreshing relay." };
  }

  await prisma.rewardGrant.update({
    where: { id: grantId },
    data: {
      status: "DEFERRED",
      reviewedById: reviewerId,
      reviewNote: note?.slice(0, 500) ?? null,
      updatedAt: new Date(),
    },
  });

  return { ok: true };
}
