import { createHash } from "crypto";
import { headers } from "next/headers";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type AuditAction =
  | "invite.validate"
  | "invite.validate.failed"
  | "auth.register"
  | "auth.register.failed"
  | "auth.login"
  | "auth.login.failed"
  | "auth.logout"
  | "auth.email.verify.request"
  | "auth.email.verified"
  | "auth.password.reset.request"
  | "auth.password.reset.complete"
  | "access.denied.admin"
  | "access.denied.moderation"
  | "profile.update"
  | "profile.spotify.update"
  | "profile.spotify.clear"
  | "profile.title.update"
  | "theme.update"
  | "invite.create"
  | "invite.create.with_verification"
  | "invite.revoke"
  | "invite.verification.match"
  | "invite.verification.mismatch"
  | "invite.verification.missing"
  | "user.auto_approve.verification"
  | "user.approve"
  | "user.approve.override_mismatch"
  | "user.reject"
  | "announcement.create"
  | "announcement.update"
  | "announcement.publish"
  | "announcement.archive"
  | "event.create"
  | "event.update"
  | "event.publish"
  | "event.cancel"
  | "moderation.report.create"
  | "moderation.report.status"
  | "moderation.report.assign"
  | "moderation.note.create"
  | "moderation.action"
  | "character.create"
  | "character.update"
  | "faction.join.request"
  | "faction.join.approve"
  | "faction.join.reject"
  | "faction.create"
  | "lore.create"
  | "lore.publish"
  | "lore.unlock"
  | "archive.submit.article"
  | "archive.submit.repo"
  | "archive.comment.create"
  | "archive.item.status"
  | "archive.comment.hide"
  | "deaddrop.create"
  | "deaddrop.view"
  | "mission.create"
  | "mission.update"
  | "mission.join"
  | "mission.leave"
  | "mission.complete"
  | "mission.submit"
  | "mission.review.approve"
  | "mission.review.reject"
  | "mission.badge.verify"
  | "cipher.solved"
  | "user.disable"
  | "user.enable"
  | "user.role.assign"
  | "user.status.assign"
  | "user.faction.assign"
  | "user.faction.remove"
  | "user.faction.reputation"
  | "user.faction.primary"
  | "user.badge.award"
  | "media.album.create"
  | "media.track.upload"
  | "media.track.update"
  | "media.track.delete"
  | "chat.message.post"
  | "chat.message.delete"
  | "chat.room.clear"
  | "net_neighbor.submit"
  | "net_neighbor.review"
  | "profile.customization.update"
  | "profile.customization.disable"
  | "profile.world.update"
  | "profile.asset.upload"
  | "profile.callsign.update"
  | "avatar.save"
  | "avatar.part.upload"
  | "avatar.forge.request"
  | "avatar.forge.approve"
  | "avatar.forge.reject"
  | "avatar.forge.revoke"
  | "avatar.forge.code.generated"
  | "avatar.forge.unlock.success"
  | "avatar.forge.unlock.failed"
  | "avatar.forge.link.revealed"
  | "xenobiology.record.created"
  | "xenobiology.record.updated"
  | "xenobiology.record.archived"
  | "xenobiology.record.deleted"
  | "xenobiology.generation.saved"
  | "ai.generation.completed"
  | "ai.generation.failed"
  | "ai.generation.requested"
  | "ai.template.invoked"
  | "ai.tool.executed"
  | "ai.tool.failed"
  | "xenobiology.identity.sealed"
  | "xenobiology.discovery.registered"
  | "xenobiology.discovery.duplicate_self"
  | "xenobiology.discovery.duplicate_other"
  | "xenobiology.publication.created"
  | "xenobiology.publication.updated"
  | "xenobiology.publication.withdrawn"
  | "xenobiology.naming.proposed"
  | "xenobiology.naming.withdrawn"
  | "xenobiology.naming.approved"
  | "xenobiology.naming.rejected"
  | "xenobiology.naming.rename_approved"
  | "xenobiology.naming.reported"
  | "xenobiology.naming.report_resolved"
  | "xenobiology.companion.authorized"
  | "xenobiology.companion.token_refreshed"
  | "xenobiology.companion.refresh_reuse_detected"
  | "xenobiology.companion.revoked"
  | "xenobiology.companion.sync_pull"
  | "xenobiology.companion.sync_push"
  | "xenobiology.companion.sync_conflict"
  | "alliance.membership.assign"
  | "alliance.membership.remove"
  | "community.submission.submit"
  | "community.submission.review"
  | "forum.thread.create"
  | "forum.thread.moderate"
  | "forum.comment.create"
  | "forum.comment.moderate"
  | "forum.reaction"
  | "forum.report.create"
  | "forum.profile.update"
  | "forum.signature.create"
  | "forum.identity.moderate"
  | "volunteer.response.submit"
  | "volunteer.response.review"
  | "volunteer.opportunity.create"
  | "volunteer.listing.create"
  | "volunteer.listing.review"
  | "volunteer.listing.response"
  | "volunteer.listing.response.review"
  | "volunteer.listing.report"
  | "guild.request"
  | "guild.review"
  | "guild.join"
  | "guild.membership.review"
  | "lore.submit"
  | "lore.review"
  | "recognition.grant"
  | "recognition.revoke"
  | "mmo.dead_drop.submit"
  | "mmo.dead_drop.review"
  | "admin.reward.grant"
  | "admin.reward.revoke"
  | "archivist.action";

interface AuditEntry {
  action: AuditAction;
  actorId?: string | null;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}

function hashIp(ip: string): string {
  const salt = process.env.AUTH_SECRET ?? "dev-salt";
  return createHash("sha256")
    .update(`${ip}:${salt}`)
    .digest("hex")
    .slice(0, 32);
}

async function getRequestMeta(): Promise<{
  ipHash: string | null;
  userAgent: string | null;
}> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  const userAgent = h.get("user-agent");
  return {
    ipHash: ip ? hashIp(ip) : null,
    userAgent: userAgent ? userAgent.slice(0, 512) : null,
  };
}

export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  try {
    const { ipHash, userAgent } = await getRequestMeta();
    await prisma.auditLog.create({
      data: {
        action: entry.action,
        actorId: entry.actorId ?? null,
        targetType: entry.targetType,
        targetId: entry.targetId,
        metadata: (entry.metadata as Prisma.InputJsonValue) ?? undefined,
        ipHash,
        userAgent,
      },
    });
  } catch (error) {
    console.error("[audit] Failed to write log:", entry.action, error);
  }
}
