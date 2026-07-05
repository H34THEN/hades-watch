import { FIRST_DESCENT_PACK_ID } from "@/lib/missions/first-descent-pack";
import {
  ONBOARDING_COMPLETION_SOURCE,
  ONBOARDING_STEPS,
  onboardingProgressMessage,
  type OnboardingStepDefinition,
  type OnboardingStepSlug,
  type OnboardingStepStatus,
} from "@/lib/mmo/onboarding-steps";
import { prisma } from "@/lib/prisma";
import { processSourceRewards } from "@/lib/rewards/reward-pipeline";

export type { OnboardingStepStatus };

export interface OnboardingStepProgress extends OnboardingStepDefinition {
  status: OnboardingStepStatus;
  sourceStatus?: string;
}

export interface NewOperativeOnboardingProgress {
  userId: string;
  completedCount: number;
  totalRequiredCount: number;
  percentComplete: number;
  progressMessage: string;
  pathComplete: boolean;
  onboardingRewardGranted: boolean;
  suggestedNextSlug: OnboardingStepSlug | null;
  latestFieldLogSummary: string | null;
  latestRewardTitle: string | null;
  steps: OnboardingStepProgress[];
}

async function getManualProgress(userId: string) {
  const rows = await prisma.onboardingProgress.findMany({
    where: { userId },
  });
  return new Map(rows.map((r) => [r.stepSlug, r]));
}

function isManualComplete(
  slug: string,
  manual: Map<string, { status: string }>,
): boolean {
  const row = manual.get(slug);
  return row?.status === "COMPLETE" || row?.status === "SKIPPED";
}

export async function getNewOperativeOnboardingProgress(
  userId: string,
): Promise<NewOperativeOnboardingProgress> {
  const [
    manual,
    profileWorld,
    customization,
    firstDescentParticipations,
    firstDescentPending,
    deadDropCompleted,
    deadDropPending,
    dailyCompleted,
    dailyPending,
    fieldLogCount,
    latestFieldLog,
    grantedRewards,
    pendingRewards,
    onboardingGrants,
  ] = await Promise.all([
    getManualProgress(userId),
    prisma.profileWorld.findUnique({
      where: { userId },
      select: { id: true, globalThemeConfig: true, moduleConfig: true, activeRelicBuildId: true },
    }),
    prisma.userProfileCustomization.findUnique({
      where: { userId },
      select: { relicThemeConfig: true, relicModuleConfig: true },
    }),
    prisma.missionParticipation.findMany({
      where: {
        userId,
        status: "Completed",
        quest: { missionPack: FIRST_DESCENT_PACK_ID },
      },
      include: { quest: { select: { slug: true, title: true } } },
      take: 5,
    }),
    prisma.missionSubmission.findFirst({
      where: {
        userId,
        status: "Pending",
        quest: { missionPack: FIRST_DESCENT_PACK_ID },
      },
      include: { quest: { select: { title: true } } },
    }),
    prisma.mmoDeadDropSubmission.findFirst({
      where: {
        userId,
        status: { in: ["APPROVED", "AUTO_COMPLETED"] },
      },
      include: { deadDrop: { select: { slug: true, title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.mmoDeadDropSubmission.findFirst({
      where: { userId, status: "PENDING" },
      include: { deadDrop: { select: { title: true } } },
    }),
    prisma.mmoPlayableSubmission.findFirst({
      where: {
        userId,
        status: { in: ["APPROVED", "AUTO_COMPLETED"] },
        prompt: { functionSlug: "daily-signals" },
      },
      include: { prompt: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.mmoPlayableSubmission.findFirst({
      where: {
        userId,
        status: "PENDING",
        prompt: { functionSlug: "daily-signals" },
      },
      include: { prompt: { select: { title: true } } },
    }),
    prisma.mmoFieldLog.count({ where: { userId, status: "ACTIVE" } }),
    prisma.mmoFieldLog.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      select: { message: true },
    }),
    prisma.rewardGrant.findMany({
      where: { userId, status: "GRANTED" },
      orderBy: { grantedAt: "desc" },
      take: 5,
    }),
    prisma.rewardGrant.count({
      where: { userId, status: "PENDING_REVIEW" },
    }),
    prisma.rewardGrant.findMany({
      where: {
        userId,
        sourceType: "onboarding",
        sourceSlug: ONBOARDING_COMPLETION_SOURCE,
      },
      take: 1,
    }),
  ]);

  const hasProfileSignal = Boolean(
    profileWorld?.globalThemeConfig ||
      profileWorld?.moduleConfig ||
      profileWorld?.activeRelicBuildId ||
      customization?.relicThemeConfig ||
      customization?.relicModuleConfig,
  );

  const stepStatuses: Record<OnboardingStepSlug, OnboardingStepStatus> = {
    "review-dossier": isManualComplete("review-dossier", manual) ? "complete" : "available",
    "profile-world":
      isManualComplete("profile-world", manual) || hasProfileSignal
        ? "complete"
        : "available",
    "first-descent": firstDescentParticipations.length > 0
      ? "complete"
      : firstDescentPending
        ? "pending"
        : "available",
    "dead-drop": deadDropCompleted
      ? "complete"
      : deadDropPending
        ? "pending"
        : "available",
    "daily-signal": dailyCompleted
      ? "complete"
      : dailyPending
        ? "pending"
        : "available",
    "field-log":
      fieldLogCount > 0 || isManualComplete("field-log-viewed", manual)
        ? "complete"
        : "available",
    "reward-trace":
      grantedRewards.length > 0 || onboardingGrants.some((g) => g.status === "GRANTED")
        ? "complete"
        : pendingRewards > 0
          ? "pending"
          : "available",
    "choose-path": "optional",
  };

  const steps: OnboardingStepProgress[] = ONBOARDING_STEPS.map((def) => {
    let sourceStatus: string | undefined;
    if (def.slug === "first-descent" && firstDescentParticipations[0]) {
      sourceStatus = firstDescentParticipations[0].quest.title;
    } else if (def.slug === "first-descent" && firstDescentPending) {
      sourceStatus = `${firstDescentPending.quest.title} · pending review`;
    } else if (def.slug === "dead-drop" && deadDropCompleted) {
      sourceStatus = deadDropCompleted.deadDrop.title;
    } else if (def.slug === "daily-signal" && dailyCompleted) {
      sourceStatus = dailyCompleted.prompt.title;
    } else if (def.slug === "reward-trace" && grantedRewards[0]) {
      sourceStatus = grantedRewards[0].rewardSlug;
    }
    return {
      ...def,
      status: stepStatuses[def.slug],
      sourceStatus,
    };
  });

  const progressSteps = steps.filter((s) => s.countsTowardProgress);
  const completedCount = progressSteps.filter((s) => s.status === "complete").length;
  const totalRequiredCount = progressSteps.length;
  const percentComplete = Math.round((completedCount / totalRequiredCount) * 100);

  const coreGameplayComplete =
    stepStatuses["first-descent"] === "complete" &&
    stepStatuses["dead-drop"] === "complete" &&
    stepStatuses["daily-signal"] === "complete" &&
    stepStatuses["field-log"] === "complete";

  const onboardingRewardGranted = onboardingGrants.some((g) => g.status === "GRANTED");

  const pathComplete =
    completedCount >= totalRequiredCount ||
    (coreGameplayComplete && onboardingRewardGranted);

  const suggestedNextSlug =
    steps.find((s) => s.countsTowardProgress && s.status === "available")?.slug ??
    steps.find((s) => s.countsTowardProgress && s.status === "pending")?.slug ??
    ("choose-path" as const);

  const latestReward = grantedRewards[0];
  let latestRewardTitle: string | null = null;
  if (latestReward) {
    const badge = await prisma.badge.findUnique({
      where: { slug: latestReward.rewardSlug },
      select: { name: true },
    });
    latestRewardTitle = badge?.name ?? latestReward.rewardSlug;
  }

  return {
    userId,
    completedCount,
    totalRequiredCount,
    percentComplete,
    progressMessage: onboardingProgressMessage(percentComplete),
    pathComplete,
    onboardingRewardGranted,
    suggestedNextSlug,
    latestFieldLogSummary: latestFieldLog?.message ?? null,
    latestRewardTitle,
    steps,
  };
}

export async function isOnboardingPathComplete(userId: string): Promise<boolean> {
  const progress = await getNewOperativeOnboardingProgress(userId);
  return progress.pathComplete;
}

/** Grant New Operative path rewards when core gameplay steps are complete. */
export async function ensureNewOperativePathReward(userId: string): Promise<boolean> {
  const progress = await getNewOperativeOnboardingProgress(userId);
  if (progress.onboardingRewardGranted) return false;

  const coreComplete =
    progress.steps.find((s) => s.slug === "first-descent")?.status === "complete" &&
    progress.steps.find((s) => s.slug === "dead-drop")?.status === "complete" &&
    progress.steps.find((s) => s.slug === "daily-signal")?.status === "complete" &&
    progress.steps.find((s) => s.slug === "field-log")?.status === "complete";

  if (!coreComplete) return false;

  await processSourceRewards({
    userId,
    sourceType: "onboarding",
    sourceSlug: ONBOARDING_COMPLETION_SOURCE,
    reviewApproved: true,
  });
  return true;
}
