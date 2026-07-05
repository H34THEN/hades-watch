"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser, isApprovedUser, requireAuth } from "@/lib/auth/session";
import { isModerator } from "@/lib/auth/roles";
import { recordReputationEvent } from "@/lib/community/reputation";
import { prisma } from "@/lib/prisma";
import { buildCompletionFeedback } from "@/lib/rewards/reward-grant-types";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import {
  approvePendingRewardGrants,
  processSourceRewards,
} from "@/lib/rewards/reward-pipeline";

export interface ExpandedPlayActionResult {
  success: boolean;
  message?: string;
  error?: string;
  feedback?: CompletionFeedback;
}

const EXPANDED_PLAY_PATHS = [
  "/mmo/daily-signals",
  "/mmo/faction-calls",
  "/community/public-works",
  "/mmo/field-log",
  "/mmo/onboarding",
  "/profile/dossier/history",
  "/profile/world",
  "/admin/archivist",
  "/admin/rewards",
] as const;

function revalidateExpandedPlayPaths() {
  for (const path of EXPANDED_PLAY_PATHS) {
    revalidatePath(path);
  }
}

async function getPlayerLabel(userId: string): Promise<string> {
  const character = await prisma.character.findUnique({
    where: { userId },
    select: { callsign: true },
  });
  if (character?.callsign) return character.callsign;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  return user?.name ?? "An operative";
}

function startOfDay(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfWeek(): Date {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function hasRecentCompletion(userId: string, promptId: string, repeatability: string, cooldown?: string | null) {
  const since =
    repeatability === "weekly" || cooldown === "weekly" ? startOfWeek() : startOfDay();
  const existing = await prisma.mmoPlayableSubmission.findFirst({
    where: {
      userId,
      promptId,
      createdAt: { gte: since },
      status: { in: ["APPROVED", "AUTO_COMPLETED", "PENDING"] },
    },
  });
  return !!existing;
}

async function hasPendingPublicWorksSubmission(userId: string, taskSlug: string) {
  const existing = await prisma.mmoPlayableSubmission.findFirst({
    where: {
      userId,
      proofText: taskSlug,
      status: { in: ["PENDING", "APPROVED", "AUTO_COMPLETED"] },
    },
  });
  return !!existing;
}

async function createFieldLog(
  userId: string,
  characterId: string | null,
  template: string,
  visibility: "private" | "approved_users" = "approved_users",
) {
  const player = await getPlayerLabel(userId);
  const message = template.replace("[callsign]", player);
  await prisma.mmoFieldLog.create({
    data: {
      userId,
      characterId,
      message,
      visibility,
      status: "ACTIVE",
    },
  });
}

async function grantPromptReputation(
  userId: string,
  prompt: { reputationCategory: string | null; reputationPoints: number; slug: string; metadata: unknown },
) {
  const meta = prompt.metadata as { noRepFarm?: boolean } | null;
  if (meta?.noRepFarm || !prompt.reputationCategory || prompt.reputationPoints <= 0) return;

  await recordReputationEvent({
    userId,
    category: prompt.reputationCategory as Parameters<typeof recordReputationEvent>[0]["category"],
    points: prompt.reputationPoints,
    reason: `Expanded play: ${prompt.slug}`,
    sourceType: "play_prompt",
    sourceId: prompt.slug,
  });
}

async function resolveRewardSourceSlug(submission: {
  proofText: string | null;
  prompt: { slug: string };
}): Promise<string> {
  if (
    submission.proofText &&
    (submission.prompt.slug === "public-works-task-submit" ||
      submission.prompt.slug === "assignment-public-works-first-step")
  ) {
    const task = await prisma.mmoPublicWorksTask.findUnique({
      where: { slug: submission.proofText },
      select: { slug: true },
    });
    if (task) return task.slug;
  }
  return submission.prompt.slug;
}

async function resolveFieldLogTemplate(submission: {
  userId: string;
  proofText: string | null;
  prompt: { slug: string; fieldLogTemplate: string | null; functionSlug: string };
}): Promise<string | null> {
  if (
    submission.proofText &&
    (submission.prompt.slug === "public-works-task-submit" ||
      submission.prompt.slug === "assignment-public-works-first-step")
  ) {
    const task = await prisma.mmoPublicWorksTask.findUnique({
      where: { slug: submission.proofText },
      select: { title: true },
    });
    if (task) {
      const player = await getPlayerLabel(submission.userId);
      return `${player} completed a Public Works task: ${task.title}.`;
    }
  }

  if (submission.prompt.slug === "daily-rest-signal") {
    return "[callsign] logged a Rest Signal.";
  }

  return submission.prompt.fieldLogTemplate;
}

const READ_ONLY_ACTIONS = new Set([
  "READ_SIGNAL",
  "VISIT_ARCHIVE",
  "VISIT_FACTION_FLOOR",
  "JOIN_DISCUSSION",
  "VISIT_PROFILE_WORLD",
  "READ_NET_NEIGHBOR",
  "OPEN_DEAD_DROP",
  "VISIT_SIGNAL_PLAYER",
  "REST_SIGNAL",
  "MARK_COMPLETE",
  "ATTEMPT_CIPHER",
]);

export async function completePlayablePromptAction(
  promptSlug: string,
  input?: { body?: string; url?: string; proofText?: string },
): Promise<ExpandedPlayActionResult> {
  const user = await requireAuth();
  const prompt = await prisma.mmoPlayablePrompt.findUnique({ where: { slug: promptSlug } });
  if (!prompt) return { success: false, error: "Prompt not found." };

  if (await hasRecentCompletion(user.id, prompt.id, prompt.repeatability, prompt.cooldown)) {
    return { success: false, error: "Cooldown active for this prompt." };
  }

  const character = await prisma.character.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  const needsBody = !READ_ONLY_ACTIONS.has(prompt.actionType) && prompt.actionType !== "REST_SIGNAL";
  const hasContent = !!(input?.body?.trim() || input?.url?.trim() || input?.proofText?.trim());
  if (needsBody && !hasContent) {
    return { success: false, error: "A response is required for this prompt." };
  }

  const autoComplete =
    !prompt.reviewRequired &&
    (READ_ONLY_ACTIONS.has(prompt.actionType) ||
      prompt.actionType === "REST_SIGNAL" ||
      (hasContent && needsBody));
  const status = autoComplete ? "AUTO_COMPLETED" : "PENDING";
  const visibility = prompt.reviewRequired || status === "PENDING" ? "private" : "approved_users";

  const submission = await prisma.mmoPlayableSubmission.create({
    data: {
      promptId: prompt.id,
      userId: user.id,
      characterId: character?.id ?? null,
      body: input?.body?.slice(0, 2000) ?? null,
      url: input?.url?.slice(0, 500) ?? null,
      proofText: input?.proofText?.slice(0, 2000) ?? null,
      status,
      visibility,
    },
  });

  let fieldLogCreated = false;
  const restSignal = prompt.slug === "daily-rest-signal";
  const fieldLogTemplate =
    restSignal && prompt.fieldLogTemplate
      ? prompt.fieldLogTemplate
      : prompt.fieldLogTemplate;

  if (autoComplete && fieldLogTemplate) {
    await createFieldLog(user.id, character?.id ?? null, fieldLogTemplate);
    fieldLogCreated = true;
    if (!restSignal) {
      await grantPromptReputation(user.id, prompt);
    }
  } else if (status === "PENDING") {
    const player = await getPlayerLabel(user.id);
    const pendingMessage =
      prompt.functionSlug === "weekly-faction-calls"
        ? `${player} submitted a Weekly Faction Call for review.`
        : `${player} submitted a response for review.`;
    await prisma.mmoFieldLog.create({
      data: {
        userId: user.id,
        characterId: character?.id ?? null,
        message: pendingMessage,
        visibility: "private",
        status: "ACTIVE",
      },
    });
    fieldLogCreated = true;
  }

  const rewards = await processSourceRewards({
    userId: user.id,
    characterId: character?.id ?? null,
    sourceType: "play_prompt",
    sourceSlug: prompt.slug,
    sourceId: submission.id,
    reviewApproved: autoComplete,
  });

  revalidateExpandedPlayPaths();

  if (status === "PENDING") {
    return {
      success: true,
      message: "Submission sealed and routed for steward review.",
      feedback: buildCompletionFeedback({ fieldLogCreated, rewards, pendingReview: true }),
    };
  }
  if (restSignal) {
    return {
      success: true,
      message: "Rest logged. Rest counts. No penalty.",
      feedback: buildCompletionFeedback({ fieldLogCreated, rewards, pendingReview: false }),
    };
  }
  return {
    success: true,
    message: "Signal acknowledged. Field Log updated.",
    feedback: buildCompletionFeedback({ fieldLogCreated, rewards }),
  };
}

export async function submitPublicWorksTaskAction(
  taskSlug: string,
  input: { body: string; url?: string },
): Promise<ExpandedPlayActionResult> {
  const user = await requireAuth();
  if (!isApprovedUser(user)) {
    return { success: false, error: "Operative approval required." };
  }

  const task = await prisma.mmoPublicWorksTask.findUnique({ where: { slug: taskSlug } });
  if (!task) return { success: false, error: "Task not found." };
  if (!input.body?.trim()) return { success: false, error: "Completion note required." };

  if (await hasPendingPublicWorksSubmission(user.id, taskSlug)) {
    return { success: false, error: "You already have a submission for this task." };
  }

  const pwPrompt =
    (await prisma.mmoPlayablePrompt.findFirst({ where: { slug: "public-works-task-submit" } })) ??
    (await prisma.mmoPlayablePrompt.findFirst({ where: { slug: "assignment-public-works-first-step" } }));

  const character = await prisma.character.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  let submissionId: string | null = null;
  if (pwPrompt) {
    const submission = await prisma.mmoPlayableSubmission.create({
      data: {
        promptId: pwPrompt.id,
        userId: user.id,
        characterId: character?.id ?? null,
        body: input.body.slice(0, 2000),
        url: input.url?.slice(0, 500) ?? null,
        proofText: taskSlug,
        status: "PENDING",
        visibility: "private",
      },
    });
    submissionId = submission.id;
  }

  const player = await getPlayerLabel(user.id);
  await prisma.mmoFieldLog.create({
    data: {
      userId: user.id,
      characterId: character?.id ?? null,
      message: `${player} filed a Public Works signal for review: ${task.title}.`,
      visibility: "private",
      status: "ACTIVE",
    },
  });

  const rewards = await processSourceRewards({
    userId: user.id,
    characterId: character?.id ?? null,
    sourceType: "play_prompt",
    sourceSlug: taskSlug,
    sourceId: submissionId,
    reviewApproved: false,
  });

  revalidateExpandedPlayPaths();

  return {
    success: true,
    message: "Public Works submission routed for review.",
    feedback: buildCompletionFeedback({ fieldLogCreated: true, rewards, pendingReview: true }),
  };
}

export async function reviewPlayableSubmissionAction(
  submissionId: string,
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION",
  reviewNote?: string,
): Promise<ExpandedPlayActionResult> {
  const user = await getSessionUser();
  if (!user) return { success: false, error: "Authentication required." };

  const roles = user.roles ?? [];
  if (!isModerator(roles)) {
    return { success: false, error: "Steward clearance required." };
  }

  const submission = await prisma.mmoPlayableSubmission.findUnique({
    where: { id: submissionId },
    include: { prompt: true },
  });
  if (!submission) return { success: false, error: "Submission not found." };

  await prisma.mmoPlayableSubmission.update({
    where: { id: submissionId },
    data: {
      status: decision,
      reviewedById: user.id,
      reviewedAt: new Date(),
      reviewNote: reviewNote?.slice(0, 500) ?? null,
      visibility: decision === "APPROVED" ? "approved_users" : "private",
    },
  });

  if (decision === "APPROVED") {
    const sourceSlug = await resolveRewardSourceSlug(submission);
    const template = await resolveFieldLogTemplate(submission);
    if (template) {
      await createFieldLog(submission.userId, submission.characterId, template);
    }
    await grantPromptReputation(submission.userId, submission.prompt);

    await approvePendingRewardGrants({
      userId: submission.userId,
      sourceType: "play_prompt",
      sourceSlug,
      reviewerId: user.id,
      characterId: submission.characterId,
    });

    await processSourceRewards({
      userId: submission.userId,
      characterId: submission.characterId,
      sourceType: "play_prompt",
      sourceSlug,
      sourceId: submission.id,
      reviewApproved: true,
      reviewerId: user.id,
    });
  }

  revalidateExpandedPlayPaths();
  revalidatePath("/mmo/play");

  return { success: true, message: `Submission ${decision.toLowerCase().replace("_", " ")}.` };
}
