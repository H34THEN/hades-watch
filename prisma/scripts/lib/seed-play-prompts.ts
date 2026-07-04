import { Prisma, PrismaClient } from "../../../src/generated/prisma/client";
import type {
  PlayablePromptSeed,
  PublicWorksTaskSeed,
} from "../../../src/lib/mmo/expanded-play-seed-data";

export async function upsertPlayFunction(
  prisma: PrismaClient,
  fn: {
    slug: string;
    title: string;
    primaryRoute: string;
    connectedSystems: string[];
    primaryPlayType: string;
    accessLevel: string;
    repeatability: string;
    reviewRequirement: string;
    mvpPriority: string;
    description: string;
    loreFraming: string;
    playerFantasy: string;
    safetyNotes: string;
    sortOrder: number;
  },
) {
  await prisma.mmoPlayFunction.upsert({
    where: { slug: fn.slug },
    create: {
      title: fn.title,
      slug: fn.slug,
      primaryRoute: fn.primaryRoute,
      connectedSystems: fn.connectedSystems,
      primaryPlayType: fn.primaryPlayType,
      accessLevel: fn.accessLevel,
      repeatability: fn.repeatability,
      reviewRequirement: fn.reviewRequirement,
      mvpPriority: fn.mvpPriority,
      description: fn.description,
      loreFraming: fn.loreFraming,
      playerFantasy: fn.playerFantasy,
      safetyNotes: fn.safetyNotes,
      sortOrder: fn.sortOrder,
      updatedAt: new Date(),
    },
    update: {
      title: fn.title,
      primaryRoute: fn.primaryRoute,
      connectedSystems: fn.connectedSystems,
      primaryPlayType: fn.primaryPlayType,
      accessLevel: fn.accessLevel,
      repeatability: fn.repeatability,
      reviewRequirement: fn.reviewRequirement,
      mvpPriority: fn.mvpPriority,
      description: fn.description,
      loreFraming: fn.loreFraming,
      playerFantasy: fn.playerFantasy,
      safetyNotes: fn.safetyNotes,
      sortOrder: fn.sortOrder,
      isActive: true,
      updatedAt: new Date(),
    },
  });
}

export async function upsertPlayablePrompts(prisma: PrismaClient, prompts: PlayablePromptSeed[], label: string) {
  for (const p of prompts) {
    await prisma.mmoPlayablePrompt.upsert({
      where: { slug: p.slug },
      create: {
        functionSlug: p.functionSlug,
        title: p.title,
        slug: p.slug,
        prompt: p.prompt,
        actionType: p.actionType,
        category: p.category ?? null,
        factionSlug: p.factionSlug ?? null,
        connectedRoute: p.connectedRoute ?? null,
        difficulty: p.difficulty ?? null,
        repeatability: p.repeatability ?? "always-available",
        cooldown: p.cooldown ?? null,
        reviewRequired: p.reviewRequired ?? false,
        proofStyle: p.proofStyle ?? null,
        rewardSummary: p.rewardSummary ?? null,
        badgeHook: p.badgeHook ?? null,
        avatarUnlockHook: p.avatarUnlockHook ?? null,
        reputationCategory: p.reputationCategory ?? null,
        reputationPoints: p.reputationPoints ?? 0,
        fieldLogTemplate: p.fieldLogTemplate ?? null,
        safetyNote: p.safetyNote ?? null,
        metadata: (p.metadata ?? {}) as Prisma.InputJsonValue,
        sortOrder: p.sortOrder,
        updatedAt: new Date(),
      },
      update: {
        functionSlug: p.functionSlug,
        title: p.title,
        prompt: p.prompt,
        actionType: p.actionType,
        category: p.category ?? null,
        factionSlug: p.factionSlug ?? null,
        connectedRoute: p.connectedRoute ?? null,
        difficulty: p.difficulty ?? null,
        repeatability: p.repeatability ?? "always-available",
        cooldown: p.cooldown ?? null,
        reviewRequired: p.reviewRequired ?? false,
        proofStyle: p.proofStyle ?? null,
        rewardSummary: p.rewardSummary ?? null,
        badgeHook: p.badgeHook ?? null,
        avatarUnlockHook: p.avatarUnlockHook ?? null,
        reputationCategory: p.reputationCategory ?? null,
        reputationPoints: p.reputationPoints ?? 0,
        fieldLogTemplate: p.fieldLogTemplate ?? null,
        safetyNote: p.safetyNote ?? null,
        metadata: (p.metadata ?? {}) as Prisma.InputJsonValue,
        sortOrder: p.sortOrder,
        status: "active",
        updatedAt: new Date(),
      },
    });
  }
  console.log(`✓ ${label} seeded (${prompts.length} prompts)`);
}

export async function upsertPublicWorksTasks(prisma: PrismaClient, tasks: PublicWorksTaskSeed[]) {
  for (const task of tasks) {
    await prisma.mmoPublicWorksTask.upsert({
      where: { slug: task.slug },
      create: {
        title: task.title,
        slug: task.slug,
        taskType: task.taskType,
        difficulty: task.difficulty,
        estimatedTime: task.estimatedTime,
        ownerRole: task.ownerRole,
        description: task.description,
        acceptanceCriteria: task.acceptanceCriteria,
        rewardSummary: task.rewardSummary,
        badgeHook: task.badgeHook ?? null,
        avatarUnlockHook: task.avatarUnlockHook ?? null,
        reviewRequired: task.reviewRequired ?? true,
        safetyNote: task.safetyNote,
        assetNeedPath: task.assetNeedPath ?? null,
        sortOrder: task.sortOrder,
        updatedAt: new Date(),
      },
      update: {
        title: task.title,
        taskType: task.taskType,
        difficulty: task.difficulty,
        estimatedTime: task.estimatedTime,
        ownerRole: task.ownerRole,
        description: task.description,
        acceptanceCriteria: task.acceptanceCriteria,
        rewardSummary: task.rewardSummary,
        badgeHook: task.badgeHook ?? null,
        avatarUnlockHook: task.avatarUnlockHook ?? null,
        reviewRequired: task.reviewRequired ?? true,
        safetyNote: task.safetyNote,
        assetNeedPath: task.assetNeedPath ?? null,
        sortOrder: task.sortOrder,
        status: "open",
        updatedAt: new Date(),
      },
    });
  }
  console.log(`✓ public works tasks seeded (${tasks.length} tasks)`);
}
