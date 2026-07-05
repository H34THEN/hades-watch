import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import type { ArchivistActionResult } from "@/lib/admin/archivist-action-feed";
import { getMissionDefinitionBySlug } from "@/lib/missions/registry";
import { PROFILE_WORLD_REVALIDATE_PATHS } from "@/lib/missions/completion-hooks";
import {
  approveMissionSubmissionAction,
  rejectMissionSubmissionAction,
  requestMissionRevisionAction,
} from "@/lib/actions/missions";
import { reviewMmoDeadDropSubmissionAction } from "@/lib/actions/text-mmo";
import {
  deferRewardGrantById,
  grantPendingRewardGrantById,
  revokeRewardGrantById,
} from "@/lib/rewards/reward-pipeline";
import { prisma } from "@/lib/prisma";

const ARCHIVIST_REVALIDATE_PATHS = [
  "/admin/archivist",
  "/admin/action-feed",
  "/admin/rewards",
  "/mmo/field-log",
  "/mmo/daily-signals",
  "/mmo/faction-calls",
  "/community/public-works",
  "/community/volunteer",
  "/profile/dossier/history",
  ...PROFILE_WORLD_REVALIDATE_PATHS,
] as const;

export function revalidateArchivistPaths(extra: string[] = []) {
  for (const path of [...ARCHIVIST_REVALIDATE_PATHS, ...extra]) {
    revalidatePath(path);
  }
}

async function logArchivistAction(input: {
  actorId: string;
  action: string;
  sourceType: string;
  sourceId: string;
  title: string;
  previousStatus?: string;
  newStatus?: string;
  note?: string;
  metadata?: Record<string, unknown>;
}) {
  await writeAuditLog({
    action: "archivist.action",
    actorId: input.actorId,
    targetType: input.sourceType,
    targetId: input.sourceId,
    metadata: {
      archivistFeed: true,
      archivistAction: input.action,
      title: input.title,
      previousStatus: input.previousStatus,
      newStatus: input.newStatus,
      note: input.note?.slice(0, 200),
      ...input.metadata,
    },
  });
}

function fail(
  sourceType: string,
  sourceId: string,
  action: string,
  title: string,
  error: string,
  stale = false,
): ArchivistActionResult {
  return { ok: false, sourceType, sourceId, action, title, message: error, stale };
}

function ok(
  sourceType: string,
  sourceId: string,
  action: string,
  title: string,
  message: string,
  extra?: Partial<ArchivistActionResult>,
): ArchivistActionResult {
  return { ok: true, sourceType, sourceId, action, title, message, ...extra };
}

export async function archivistGrantReward(
  actorId: string,
  grantId: string,
): Promise<ArchivistActionResult> {
  const grant = await prisma.rewardGrant.findUnique({
    where: { id: grantId },
    include: { user: { select: { name: true, email: true } } },
  });
  if (!grant) return fail("reward_grant", grantId, "grant_reward", "Reward grant", "Reward grant not found.");

  const title = `${grant.rewardSlug} (${grant.rewardType})`;
  const previousStatus = grant.status;
  const result = await grantPendingRewardGrantById(grantId, actorId);
  if (!result.ok) {
    return fail("reward_grant", grantId, "grant_reward", title, result.error, true);
  }

  await logArchivistAction({
    actorId,
    action: "grant_reward",
    sourceType: "reward_grant",
    sourceId: grantId,
    title,
    previousStatus,
    newStatus: result.summary.status,
    metadata: { rewardSlug: grant.rewardSlug, userId: grant.userId },
  });

  revalidateArchivistPaths();
  return ok("reward_grant", grantId, "grant_reward", title, "Reward granted and audit logged.", {
    newStatus: result.summary.status,
    rewardStatus: result.summary.status,
  });
}

export async function archivistRevokeReward(
  actorId: string,
  grantId: string,
  note?: string,
): Promise<ArchivistActionResult> {
  const grant = await prisma.rewardGrant.findUnique({ where: { id: grantId } });
  if (!grant) return fail("reward_grant", grantId, "revoke_reward", "Reward grant", "Reward grant not found.");

  const title = `${grant.rewardSlug} (${grant.rewardType})`;
  const previousStatus = grant.status;
  const result = await revokeRewardGrantById(grantId, actorId, note);
  if (!result.ok) return fail("reward_grant", grantId, "revoke_reward", title, result.error, true);

  await logArchivistAction({
    actorId,
    action: "revoke_reward",
    sourceType: "reward_grant",
    sourceId: grantId,
    title,
    previousStatus,
    newStatus: "REVOKED",
    note,
  });

  revalidateArchivistPaths();
  return ok("reward_grant", grantId, "revoke_reward", title, "Reward revoked. No public grant issued.", {
    newStatus: "REVOKED",
    rewardStatus: "REVOKED",
  });
}

export async function archivistDeferReward(
  actorId: string,
  grantId: string,
  note?: string,
): Promise<ArchivistActionResult> {
  const grant = await prisma.rewardGrant.findUnique({ where: { id: grantId } });
  if (!grant) return fail("reward_grant", grantId, "mark_deferred", "Reward grant", "Reward grant not found.");

  const title = `${grant.rewardSlug} (${grant.rewardType})`;
  const previousStatus = grant.status;
  const result = await deferRewardGrantById(grantId, actorId, note);
  if (!result.ok) return fail("reward_grant", grantId, "mark_deferred", title, result.error, true);

  await logArchivistAction({
    actorId,
    action: "mark_deferred",
    sourceType: "reward_grant",
    sourceId: grantId,
    title,
    previousStatus,
    newStatus: "DEFERRED",
    note,
  });

  revalidateArchivistPaths();
  return ok("reward_grant", grantId, "mark_deferred", title, "Reward marked deferred.", {
    newStatus: "DEFERRED",
    rewardStatus: "DEFERRED",
  });
}

export async function archivistApproveMission(
  actorId: string,
  submissionId: string,
  note?: string,
): Promise<ArchivistActionResult> {
  const submission = await prisma.missionSubmission.findUnique({
    where: { id: submissionId },
    include: { quest: true },
  });
  if (!submission || submission.status !== "Pending") {
    return fail(
      "mission_submission",
      submissionId,
      "approve",
      submission?.quest.title ?? "Mission",
      "Signal already handled. Refreshing relay.",
      true,
    );
  }

  const packMission = getMissionDefinitionBySlug(submission.quest.slug);
  const requiredSlugs: string[] = Array.isArray(submission.quest.requiredBadgeSlugs)
    ? submission.quest.requiredBadgeSlugs.filter((s): s is string => typeof s === "string")
    : (packMission?.requiredBadgeSlugs ?? []);

  const result = await approveMissionSubmissionAction(submissionId, requiredSlugs, note);
  if (!result.success) {
    return fail("mission_submission", submissionId, "approve", submission.quest.title, result.error ?? "Approve failed.", true);
  }

  await logArchivistAction({
    actorId,
    action: "approve",
    sourceType: "mission_submission",
    sourceId: submissionId,
    title: submission.quest.title,
    previousStatus: "Pending",
    newStatus: "Approved",
    note,
    metadata: { questSlug: submission.quest.slug },
  });

  revalidateArchivistPaths([`/mmo/missions/${submission.quest.slug}`, "/admin/missions"]);
  return ok(
    "mission_submission",
    submissionId,
    "approve",
    submission.quest.title,
    "Mission approved. Field Log and reward hooks updated.",
    { newStatus: "Approved", fieldLogCreated: true },
  );
}

export async function archivistRejectMission(
  actorId: string,
  submissionId: string,
  note: string,
): Promise<ArchivistActionResult> {
  if (!note.trim()) {
    return fail("mission_submission", submissionId, "reject", "Mission", "Review note required for rejection.");
  }

  const submission = await prisma.missionSubmission.findUnique({
    where: { id: submissionId },
    include: { quest: true },
  });
  if (!submission || submission.status !== "Pending") {
    return fail(
      "mission_submission",
      submissionId,
      "reject",
      submission?.quest.title ?? "Mission",
      "Signal already handled. Refreshing relay.",
      true,
    );
  }

  const result = await rejectMissionSubmissionAction(submissionId, note);
  if (!result.success) {
    return fail("mission_submission", submissionId, "reject", submission.quest.title, result.error ?? "Reject failed.", true);
  }

  await logArchivistAction({
    actorId,
    action: "reject",
    sourceType: "mission_submission",
    sourceId: submissionId,
    title: submission.quest.title,
    previousStatus: "Pending",
    newStatus: "Rejected",
    note,
  });

  revalidateArchivistPaths([`/mmo/missions/${submission.quest.slug}`, "/admin/missions"]);
  return ok("mission_submission", submissionId, "reject", submission.quest.title, "Mission rejected. No reward granted.", {
    newStatus: "Rejected",
  });
}

export async function archivistRequestMissionRevision(
  actorId: string,
  submissionId: string,
  note: string,
): Promise<ArchivistActionResult> {
  if (!note.trim()) {
    return fail("mission_submission", submissionId, "request_revision", "Mission", "Revision note required.");
  }

  const submission = await prisma.missionSubmission.findUnique({
    where: { id: submissionId },
    include: { quest: true },
  });
  if (!submission || submission.status !== "Pending") {
    return fail(
      "mission_submission",
      submissionId,
      "request_revision",
      submission?.quest.title ?? "Mission",
      "Signal already handled. Refreshing relay.",
      true,
    );
  }

  const result = await requestMissionRevisionAction(submissionId, note);
  if (!result.success) {
    return fail(
      "mission_submission",
      submissionId,
      "request_revision",
      submission.quest.title,
      result.error ?? "Revision request failed.",
      true,
    );
  }

  await logArchivistAction({
    actorId,
    action: "request_revision",
    sourceType: "mission_submission",
    sourceId: submissionId,
    title: submission.quest.title,
    previousStatus: "Pending",
    newStatus: "NeedsRevision",
    note,
  });

  revalidateArchivistPaths([`/mmo/missions/${submission.quest.slug}`, "/admin/missions"]);
  return ok(
    "mission_submission",
    submissionId,
    "request_revision",
    submission.quest.title,
    "Revision requested. No reward granted.",
    { newStatus: "NeedsRevision" },
  );
}

export async function archivistReviewDeadDrop(
  actorId: string,
  submissionId: string,
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION",
  note?: string,
): Promise<ArchivistActionResult> {
  const submission = await prisma.mmoDeadDropSubmission.findUnique({
    where: { id: submissionId },
    include: { deadDrop: true },
  });
  if (!submission || submission.status !== "PENDING") {
    return fail(
      "mmo_dead_drop_submission",
      submissionId,
      decision === "APPROVED" ? "approve" : decision === "REJECTED" ? "reject" : "request_revision",
      submission?.deadDrop.title ?? "Dead Drop",
      "Signal already handled. Refreshing relay.",
      true,
    );
  }

  if ((decision === "REJECTED" || decision === "NEEDS_REVISION") && !note?.trim()) {
    return fail(
      "mmo_dead_drop_submission",
      submissionId,
      decision === "REJECTED" ? "reject" : "request_revision",
      submission.deadDrop.title,
      "Review note required.",
    );
  }

  const action = decision === "APPROVED" ? "approve" : decision === "REJECTED" ? "reject" : "request_revision";
  const result = await reviewMmoDeadDropSubmissionAction(submissionId, decision, note);
  if (!result.success) {
    return fail("mmo_dead_drop_submission", submissionId, action, submission.deadDrop.title, result.error ?? "Review failed.", true);
  }

  await logArchivistAction({
    actorId,
    action,
    sourceType: "mmo_dead_drop_submission",
    sourceId: submissionId,
    title: submission.deadDrop.title,
    previousStatus: "PENDING",
    newStatus: decision,
    note,
    metadata: { dropSlug: submission.deadDrop.slug },
  });

  revalidateArchivistPaths([
    `/dead-drops/${submission.deadDrop.slug}`,
    "/dead-drops",
    "/admin/mmo-submissions",
  ]);

  const message =
    decision === "APPROVED"
      ? "Dead Drop approved. Signal recorded."
      : decision === "NEEDS_REVISION"
        ? "Revision requested. No reward granted."
        : "Dead Drop rejected. No reward granted.";

  return ok("mmo_dead_drop_submission", submissionId, action, submission.deadDrop.title, message, {
    newStatus: decision,
    fieldLogCreated: decision === "APPROVED",
  });
}
