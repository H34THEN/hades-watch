"use server";

import { redirect } from "next/navigation";
import { reviewNetNeighborAction } from "@/lib/actions/net-neighbors";
import { setArchiveItemStatusAction } from "@/lib/actions/archive-items";
import { reviewPlayableSubmissionAction } from "@/lib/actions/expanded-play";
import { reviewCommunitySubmissionAction } from "@/lib/actions/community-builder";
import { reviewVolunteerResponseAction } from "@/lib/actions/volunteer";
import {
  reviewVolunteerListingAction,
} from "@/lib/actions/volunteer-board";
import { reviewGlitchSubmission } from "@/lib/arcane-tools/gl1tch-lexicon-actions";
import { reviewAvatarForgeAccessAction } from "@/lib/actions/avatar-forge-access";
import { writeAuditLog } from "@/lib/audit";
import type {
  ArchivistActionResult,
  ArchivistQuickActionType,
} from "@/lib/admin/archivist-action-feed";
import {
  archivistApproveMission,
  archivistDeferReward,
  archivistGrantReward,
  archivistRejectMission,
  archivistRequestMissionRevision,
  archivistReviewDeadDrop,
  archivistRevokeReward,
  revalidateArchivistPaths,
} from "@/lib/admin/archivist-actions";
import { isAdmin } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";

export type ArchivistFeedActionResult =
  | { success: true; message?: string; detail?: ArchivistActionResult }
  | { success: false; error: string; stale?: boolean };

async function requireArchivistAdmin() {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.roles)) {
    return { ok: false as const, error: "Owner or Admin clearance required." };
  }
  return { ok: true as const, user };
}

function toClientResult(result: ArchivistActionResult): ArchivistFeedActionResult {
  if (!result.ok) {
    return { success: false, error: result.message, stale: result.stale };
  }
  return {
    success: true,
    message: "ACTION CONFIRMED // SIGNAL HANDLED",
    detail: result,
  };
}

export async function executeArchivistQuickAction(
  sourceType: string,
  sourceId: string,
  action: ArchivistQuickActionType,
  note?: string,
): Promise<ArchivistFeedActionResult> {
  const auth = await requireArchivistAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  if (action === "open") {
    return { success: false, error: "Use the open link — not a server action." };
  }

  let result: ArchivistActionResult;

  switch (sourceType) {
    case "reward_grant":
      if (action === "grant_reward") result = await archivistGrantReward(auth.user.id, sourceId);
      else if (action === "revoke_reward") result = await archivistRevokeReward(auth.user.id, sourceId, note);
      else if (action === "mark_deferred") result = await archivistDeferReward(auth.user.id, sourceId, note);
      else return { success: false, error: "Unsupported reward action." };
      break;

    case "mission_submission":
      if (action === "approve") result = await archivistApproveMission(auth.user.id, sourceId, note);
      else if (action === "reject") result = await archivistRejectMission(auth.user.id, sourceId, note ?? "");
      else if (action === "request_revision")
        result = await archivistRequestMissionRevision(auth.user.id, sourceId, note ?? "");
      else return { success: false, error: "Use Open Mission Admin for this action." };
      break;

    case "mmo_dead_drop_submission":
      if (action === "approve") result = await archivistReviewDeadDrop(auth.user.id, sourceId, "APPROVED", note);
      else if (action === "reject") result = await archivistReviewDeadDrop(auth.user.id, sourceId, "REJECTED", note);
      else if (action === "request_revision")
        result = await archivistReviewDeadDrop(auth.user.id, sourceId, "NEEDS_REVISION", note);
      else return { success: false, error: "Unsupported Dead Drop action." };
      break;

    case "net_neighbor": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewNetNeighborAction(sourceId, "APPROVED", note);
      else if (action === "reject") legacy = await reviewNetNeighborAction(sourceId, "REJECTED", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths(["/admin/net-neighbors"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "archive_item": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await setArchiveItemStatusAction(sourceId, "PUBLISHED");
      else if (action === "reject") legacy = await setArchiveItemStatusAction(sourceId, "REMOVED");
      else if (action === "hide") legacy = await setArchiveItemStatusAction(sourceId, "HIDDEN");
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action },
      });
      revalidateArchivistPaths(["/admin/archive"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "play_submission": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewPlayableSubmissionAction(sourceId, "APPROVED", note);
      else if (action === "reject") legacy = await reviewPlayableSubmissionAction(sourceId, "REJECTED", note);
      else if (action === "request_revision")
        legacy = await reviewPlayableSubmissionAction(sourceId, "NEEDS_REVISION", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths([
        "/mmo/daily-signals",
        "/mmo/faction-calls",
        "/community/public-works",
        "/mmo/play",
      ]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "community_submission": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewCommunitySubmissionAction(sourceId, "ACCEPTED", note);
      else if (action === "reject") legacy = await reviewCommunitySubmissionAction(sourceId, "REJECTED", note);
      else if (action === "request_revision")
        legacy = await reviewCommunitySubmissionAction(sourceId, "NEEDS_REVISION", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths(["/admin/community"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "volunteer_response": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewVolunteerResponseAction(sourceId, "ACCEPTED", note);
      else if (action === "reject") legacy = await reviewVolunteerResponseAction(sourceId, "DECLINED", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths(["/community/volunteer"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "volunteer_listing": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewVolunteerListingAction(sourceId, "APPROVED", note);
      else if (action === "reject") legacy = await reviewVolunteerListingAction(sourceId, "REJECTED", note);
      else if (action === "request_revision")
        legacy = await reviewVolunteerListingAction(sourceId, "NEEDS_REVISION", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths(["/community/volunteer", "/community/volunteer/my-signals"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "avatar_forge_access": {
      let legacy: { success: boolean; error?: string } = { success: false, error: "Unsupported action." };
      if (action === "approve") legacy = await reviewAvatarForgeAccessAction(sourceId, "approve", note);
      else if (action === "reject") legacy = await reviewAvatarForgeAccessAction(sourceId, "reject", note);
      if (!legacy.success) return { success: false, error: legacy.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: { archivistFeed: true, archivistAction: action, note: note?.slice(0, 200) },
      });
      revalidateArchivistPaths(["/admin/avatar-forge-access"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    case "glitch_lexicon_submission": {
      let mapped: "approve" | "reject" | "needs_revision" | null = null;
      if (action === "approve") mapped = "approve";
      else if (action === "reject") mapped = "reject";
      else if (action === "request_revision") mapped = "needs_revision";
      if (!mapped) return { success: false, error: "Unsupported lexicon action." };

      const result = await reviewGlitchSubmission(sourceId, mapped, note);
      if (!result.ok) return { success: false, error: result.error ?? "Action failed.", stale: true };
      await writeAuditLog({
        action: "archivist.action",
        actorId: auth.user.id,
        targetType: sourceType,
        targetId: sourceId,
        metadata: {
          archivistFeed: true,
          archivistAction: action,
          note: note?.slice(0, 200),
          termSlug: result.data?.termSlug,
        },
      });
      revalidateArchivistPaths(["/admin/gl1tch-lexicon", "/arcane-tools/gl1tch-lexicon"]);
      return { success: true, message: "ACTION CONFIRMED // SIGNAL HANDLED" };
    }

    default:
      return {
        success: false,
        error: "This item requires the full review page. Use Open Review.",
      };
  }

  return toClientResult(result);
}

export async function redirectArchivistAlias() {
  redirect("/admin/archivist");
}
