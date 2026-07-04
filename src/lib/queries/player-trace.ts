import { prisma } from "@/lib/prisma";
import type { PlayerTraceItem } from "@/lib/rewards/reward-grant-types";
import { getRecentRewardGrants } from "@/lib/rewards/reward-pipeline";

function missionHref(slug: string) {
  return `/mmo/missions/${slug}`;
}

function deadDropHref(slug: string) {
  return `/dead-drops/${slug}`;
}

function mapMissionSubmissionStatus(status: string): string {
  switch (status) {
    case "Pending":
      return "pending";
    case "Approved":
      return "approved";
    case "Rejected":
      return "rejected";
    case "NeedsRevision":
      return "needs_revision";
    default:
      return status.toLowerCase();
  }
}

function mapDropSubmissionStatus(status: string): string {
  switch (status) {
    case "PENDING":
      return "pending";
    case "APPROVED":
    case "AUTO_COMPLETED":
      return "approved";
    case "REJECTED":
      return "rejected";
    case "NEEDS_REVISION":
      return "needs_revision";
    default:
      return status.toLowerCase();
  }
}

export async function getPlayerGameplayTrace(userId: string): Promise<PlayerTraceItem[]> {
  const [participations, missionSubs, dropSubs, fieldLogs, rewardGrants] = await Promise.all([
    prisma.missionParticipation.findMany({
      where: { userId },
      include: { quest: { select: { slug: true, title: true } } },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
    prisma.missionSubmission.findMany({
      where: { userId },
      include: { quest: { select: { slug: true, title: true } } },
      orderBy: { submittedAt: "desc" },
      take: 50,
    }),
    prisma.mmoDeadDropSubmission.findMany({
      where: { userId },
      include: { deadDrop: { select: { slug: true, title: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.mmoFieldLog.findMany({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      take: 80,
    }),
    prisma.rewardGrant.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const items: PlayerTraceItem[] = [];
  const seenMissionComplete = new Set<string>();

  for (const p of participations) {
    if (p.status !== "Completed") continue;
    if (seenMissionComplete.has(p.quest.slug)) continue;
    seenMissionComplete.add(p.quest.slug);
    items.push({
      id: `mission:${p.id}`,
      kind: "mission",
      title: p.quest.title,
      status: "approved",
      summary: "Mission completion filed.",
      occurredAt: p.completedAt ?? p.updatedAt,
      sourceHref: missionHref(p.quest.slug),
    });
  }

  for (const s of missionSubs) {
    items.push({
      id: `mission_sub:${s.id}`,
      kind: "mission",
      title: s.quest.title,
      status: mapMissionSubmissionStatus(s.status),
      summary:
        s.status === "Pending"
          ? "Review pending."
          : s.status === "Approved"
            ? "Mission record approved."
            : s.status === "NeedsRevision"
              ? "Revision requested."
              : s.status === "Rejected"
                ? "Submission rejected."
                : "Mission submission recorded.",
      occurredAt: s.submittedAt,
      sourceHref: missionHref(s.quest.slug),
    });
  }

  for (const s of dropSubs) {
    const completed = ["AUTO_COMPLETED", "APPROVED"].includes(s.status);
    items.push({
      id: `drop:${s.id}`,
      kind: "dead_drop",
      title: s.deadDrop.title,
      status: mapDropSubmissionStatus(s.status),
      summary: completed ? "Dead Drop marked ready." : s.status === "PENDING" ? "Review pending." : "Dead Drop signal recorded.",
      occurredAt: s.createdAt,
      sourceHref: deadDropHref(s.deadDrop.slug),
    });
  }

  for (const log of fieldLogs) {
    items.push({
      id: `log:${log.id}`,
      kind: "field_log",
      title: "Field Log Entry",
      status: "approved",
      summary: log.message.length > 120 ? `${log.message.slice(0, 117)}…` : log.message,
      occurredAt: log.createdAt,
      visibility: log.visibility,
    });
  }

  for (const g of rewardGrants) {
    items.push({
      id: `reward:${g.id}`,
      kind: "reward",
      title: g.rewardSlug,
      status: g.status.toLowerCase(),
      summary:
        g.status === "GRANTED"
          ? "Reward unlocked."
          : g.status === "PENDING_REVIEW"
            ? "Reward pending review."
            : g.status === "DUPLICATE_SKIPPED"
              ? "Reward already earned."
              : "Reward hook triggered.",
      occurredAt: g.grantedAt ?? g.createdAt,
      sourceHref: g.sourceSlug.startsWith("ice-") || g.sourceSlug.includes("cache")
        ? deadDropHref(g.sourceSlug)
        : missionHref(g.sourceSlug),
    });
  }

  items.sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
  return items;
}

export async function getDossierHistorySummary(userId: string) {
  const [trace, rewards] = await Promise.all([
    getPlayerGameplayTrace(userId),
    getRecentRewardGrants(userId, 12),
  ]);

  const recentMissions = trace.filter((i) => i.kind === "mission").slice(0, 8);
  const recentDrops = trace.filter((i) => i.kind === "dead_drop").slice(0, 8);
  const recentLogs = trace.filter((i) => i.kind === "field_log").slice(0, 6);
  const pendingCount = trace.filter((i) => i.status === "pending" || i.status === "pending_review").length;

  return { recentMissions, recentDrops, recentLogs, rewards, pendingCount, totalTrace: trace.length };
}
