import { prisma } from "@/lib/prisma";
import type { PlayerTraceItem } from "@/lib/rewards/reward-grant-types";
import { getRecentRewardGrants } from "@/lib/rewards/reward-pipeline";

function missionHref(slug: string) {
  return `/mmo/missions/${slug}`;
}

function deadDropHref(slug: string) {
  return `/dead-drops/${slug}`;
}

function mapPlaySubmissionStatus(status: string): string {
  switch (status) {
    case "PENDING":
      return "pending";
    case "APPROVED":
    case "AUTO_COMPLETED":
    case "COMPLETED":
      return "approved";
    case "REJECTED":
      return "rejected";
    case "NEEDS_REVISION":
      return "needs_revision";
    default:
      return status.toLowerCase();
  }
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

function playTraceKind(functionSlug: string, proofText: string | null): PlayerTraceItem["kind"] {
  if (proofText?.startsWith("pw-")) return "public_works";
  if (proofText?.startsWith("guild:")) return "guild_project";
  if (functionSlug === "forum-quests") return "forum_quest";
  if (functionSlug === "guild-projects") return "guild_project";
  if (functionSlug === "weekly-faction-calls") return "faction_call";
  if (functionSlug === "daily-signals") return "daily_signal";
  if (functionSlug === "public-works-board") return "public_works";
  return "daily_signal";
}

function playTraceHref(functionSlug: string, proofText: string | null): string | undefined {
  if (proofText?.startsWith("pw-")) return `/community/public-works/${proofText}`;
  if (proofText?.startsWith("guild:")) {
    const guildSlug = proofText.split(":")[1];
    return guildSlug ? `/community/guilds/${guildSlug}/projects` : "/community/guilds/projects";
  }
  if (functionSlug === "forum-quests") return "/community/forums/quests";
  if (functionSlug === "guild-projects") return "/community/guilds/projects";
  if (functionSlug === "weekly-faction-calls") return "/mmo/faction-calls";
  if (functionSlug === "daily-signals") return "/mmo/daily-signals";
  if (functionSlug === "public-works-board") return "/community/public-works";
  return "/mmo/play";
}

export async function getPlayerGameplayTrace(userId: string): Promise<PlayerTraceItem[]> {
  const [participations, missionSubs, dropSubs, playSubs, fieldLogs, rewardGrants] = await Promise.all([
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
    prisma.mmoPlayableSubmission.findMany({
      where: { userId },
      include: {
        prompt: { select: { title: true, slug: true, functionSlug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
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

  const pwSlugs = playSubs.map((s) => s.proofText).filter((s): s is string => !!s?.startsWith("pw-"));
  const pwTasks =
    pwSlugs.length > 0
      ? await prisma.mmoPublicWorksTask.findMany({
          where: { slug: { in: pwSlugs } },
          select: { slug: true, title: true },
        })
      : [];
  const pwTitleBySlug = new Map(pwTasks.map((t) => [t.slug, t.title]));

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

  for (const s of playSubs) {
    const kind = playTraceKind(s.prompt.functionSlug, s.proofText);
    const pwTitle = s.proofText ? pwTitleBySlug.get(s.proofText) : undefined;
    const title = pwTitle ?? s.prompt.title;
    const status = mapPlaySubmissionStatus(s.status);
    const summary =
      kind === "public_works"
        ? status === "pending"
          ? "Public Works submission pending review."
          : status === "approved"
            ? "Public Works task approved."
            : status === "needs_revision"
              ? "Public Works revision requested."
              : "Public Works signal recorded."
        : kind === "faction_call"
          ? status === "pending"
            ? "Faction call submission pending review."
            : status === "approved"
              ? "Weekly Faction Call approved."
              : "Faction call signal recorded."
          : kind === "forum_quest"
            ? status === "pending"
              ? "Forum Quest submission pending review."
              : status === "approved"
                ? "Forum Quest approved."
                : "Forum Quest signal recorded."
            : kind === "guild_project"
              ? status === "pending"
                ? "Guild Project contribution pending review."
                : status === "approved"
                  ? "Guild Project contribution approved."
                  : "Guild Project signal recorded."
              : status === "pending"
            ? "Daily Signal pending review."
            : s.prompt.slug === "daily-rest-signal"
              ? "Rest Signal logged. Rest counts."
              : "Daily Signal recorded.";

    items.push({
      id: `play:${s.id}`,
      kind,
      title,
      status,
      summary,
      occurredAt: s.createdAt,
      sourceHref: playTraceHref(s.prompt.functionSlug, s.proofText),
      visibility: s.visibility,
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
      sourceHref:
        g.sourceSlug.startsWith("daily-") || g.sourceSlug.startsWith("weekly-")
          ? g.sourceSlug.startsWith("weekly-")
            ? "/mmo/faction-calls"
            : "/mmo/daily-signals"
          : g.sourceSlug.startsWith("pw-")
            ? `/community/public-works/${g.sourceSlug}`
            : g.sourceSlug.startsWith("ice-") || g.sourceSlug.includes("cache")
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
  const recentDailySignals = trace.filter((i) => i.kind === "daily_signal").slice(0, 6);
  const recentFactionCalls = trace.filter((i) => i.kind === "faction_call").slice(0, 6);
  const recentPublicWorks = trace.filter((i) => i.kind === "public_works").slice(0, 6);
  const recentForumQuests = trace.filter((i) => i.kind === "forum_quest").slice(0, 6);
  const recentGuildProjects = trace.filter((i) => i.kind === "guild_project").slice(0, 6);
  const recentLogs = trace.filter((i) => i.kind === "field_log").slice(0, 6);
  const pendingCount = trace.filter((i) => i.status === "pending" || i.status === "pending_review").length;

  return {
    recentMissions,
    recentDrops,
    recentDailySignals,
    recentFactionCalls,
    recentPublicWorks,
    recentForumQuests,
    recentGuildProjects,
    recentLogs,
    rewards,
    pendingCount,
    totalTrace: trace.length,
  };
}
