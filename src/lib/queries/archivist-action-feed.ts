import { prisma } from "@/lib/prisma";
import type {
  ArchivistActionFeedItem,
  ArchivistFeedStats,
  ArchivistHandledAction,
} from "@/lib/admin/archivist-action-feed";

function actorLabel(name: string | null | undefined, email: string): string {
  return name ?? email.split("@")[0] ?? "Unknown";
}

export async function getArchivistActionFeed(): Promise<{
  items: ArchivistActionFeedItem[];
  stats: ArchivistFeedStats;
}> {
  const items: ArchivistActionFeedItem[] = [];

  const [
    netNeighbors,
    archivePending,
    mmoSubmissions,
    playSubmissions,
    missionSubmissions,
    pendingRewardGrants,
    modReports,
    communitySubs,
    volunteerResponses,
    volunteerListingsPending,
    guildsPending,
    loreSubmissions,
    avatarForgePending,
    factionRequests,
    glitchLexiconPending,
  ] = await Promise.all([
    prisma.netNeighbor.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: { submittedBy: { select: { name: true, email: true } } },
    }),
    prisma.archiveItem.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: { submittedBy: { select: { name: true, email: true } } },
    }),
    prisma.mmoDeadDropSubmission.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: {
        deadDrop: { select: { title: true, slug: true } },
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.mmoPlayableSubmission.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: {
        prompt: { select: { title: true, slug: true, functionSlug: true } },
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.missionSubmission.findMany({
      where: { status: "Pending" },
      orderBy: { submittedAt: "asc" },
      take: 50,
      include: {
        quest: { select: { title: true, slug: true } },
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.rewardGrant.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.moderationReport.findMany({
      where: { status: { in: ["Open", "Reviewing"] } },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: { reporter: { select: { name: true, email: true } } },
    }),
    prisma.communitySubmission.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 30,
      include: { author: { select: { name: true, email: true } } },
    }),
    prisma.volunteerResponse.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 30,
      include: {
        user: { select: { name: true, email: true } },
        opportunity: { select: { title: true, slug: true } },
      },
    }),
    prisma.volunteerListing.findMany({
      where: { reviewStatus: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 30,
      include: { creator: { select: { name: true, email: true } } },
    }),
    prisma.guild.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: { founder: { select: { name: true, email: true } } },
    }),
    prisma.loreSubmission.findMany({
      where: { status: "SUBMITTED" },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: { author: { select: { name: true, email: true } } },
    }),
    prisma.avatarForgeAccessRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.factionMembership.findMany({
      where: { status: "Pending" },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: {
        user: { select: { name: true, email: true } },
        faction: { select: { name: true, slug: true } },
      },
    }),
    prisma.glitchLexiconSubmission.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "asc" },
      take: 30,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  for (const n of netNeighbors) {
    items.push({
      id: `net_neighbor:${n.id}`,
      sourceType: "net_neighbor",
      sourceId: n.id,
      title: n.title,
      summary: n.description?.slice(0, 160) ?? n.url,
      status: "pending",
      priority: "normal",
      category: "Net Neighbors",
      createdAt: n.createdAt,
      actorName: n.submittedBy
        ? actorLabel(n.submittedBy.name, n.submittedBy.email)
        : undefined,
      targetUrl: "/admin/net-neighbors",
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "open", label: "Open Review" },
      ],
    });
  }

  for (const a of archivePending) {
    items.push({
      id: `archive_item:${a.id}`,
      sourceType: "archive_item",
      sourceId: a.id,
      title: a.title,
      summary: a.summary?.slice(0, 160) ?? `${a.type} submission pending review`,
      status: "needs_review",
      priority: "normal",
      category: a.type === "CODE_REPO" ? "Ghost in Tech" : "State of Affairs",
      createdAt: a.createdAt,
      actorName: a.submittedBy
        ? actorLabel(a.submittedBy.name, a.submittedBy.email)
        : undefined,
      targetUrl: "/admin/archive",
      actions: [
        { action: "approve", label: "Publish" },
        { action: "reject", label: "Remove", dangerous: true },
        { action: "open", label: "Open Archive Admin" },
      ],
    });
  }

  for (const s of mmoSubmissions) {
    items.push({
      id: `mmo_dead_drop_submission:${s.id}`,
      sourceType: "mmo_dead_drop_submission",
      sourceId: s.id,
      title: s.deadDrop.title,
      summary: "Dead Drop submission pending review.",
      safePreview: s.summary
        ? `Summary provided (${s.summary.length} chars). Open admin for full review.`
        : s.body
          ? `Field response submitted (${s.body.length} chars). Proof not shown in feed.`
          : "Readiness submission awaiting steward review.",
      status: "pending",
      priority: "normal",
      category: "Dead Drops",
      createdAt: s.createdAt,
      actorName: actorLabel(s.user.name, s.user.email),
      targetUrl: "/admin/mmo-submissions",
      metadata: { dropSlug: s.deadDrop.slug },
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true, requiresNote: true },
        { action: "request_revision", label: "Request Revision", requiresNote: true },
        { action: "open", label: "Open MMO Submissions" },
      ],
    });
  }

  for (const g of pendingRewardGrants) {
    items.push({
      id: `reward_grant:${g.id}`,
      sourceType: "reward_grant",
      sourceId: g.id,
      title: `${g.rewardSlug} (${g.rewardType})`,
      summary: `Pending reward grant · ${g.sourceType} / ${g.sourceSlug}`,
      safePreview: `Reward hook awaiting Archivist review for ${g.rewardType}.`,
      status: "pending",
      priority: "normal",
      category: "Rewards",
      createdAt: g.createdAt,
      actorName: actorLabel(g.user.name, g.user.email),
      targetUrl: "/admin/rewards",
      metadata: { rewardSlug: g.rewardSlug, sourceSlug: g.sourceSlug },
      actions: [
        { action: "grant_reward", label: "Grant Reward" },
        { action: "mark_deferred", label: "Mark Deferred" },
        { action: "revoke_reward", label: "Reject / Revoke", dangerous: true },
        { action: "open", label: "Open Reward Console" },
      ],
    });
  }

  for (const s of missionSubmissions) {
    items.push({
      id: `mission_submission:${s.id}`,
      sourceType: "mission_submission",
      sourceId: s.id,
      title: s.quest.title,
      summary: `Field mission proof pending review · ${s.quest.slug}`,
      safePreview: "Mission proof packet sealed. Private proof is not shown in the feed.",
      status: "pending",
      priority: "normal",
      category: "Missions",
      createdAt: s.submittedAt,
      actorName: actorLabel(s.user.name, s.user.email),
      targetUrl: "/admin/missions",
      metadata: { questSlug: s.quest.slug },
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true, requiresNote: true },
        { action: "request_revision", label: "Request Revision", requiresNote: true },
        { action: "open", label: "Open Mission Admin" },
      ],
    });
  }

  for (const s of playSubmissions) {
    const isPublicWorks =
      s.proofText?.startsWith("pw-") ||
      s.prompt.slug === "public-works-task-submit" ||
      s.prompt.slug === "assignment-public-works-first-step";
    const isForum = s.prompt.functionSlug === "forum-quests";
    const isGuild = s.prompt.functionSlug === "guild-projects" || s.proofText?.startsWith("guild:");
    const isDaily = s.prompt.functionSlug === "daily-signals";
    const isFaction = s.prompt.functionSlug === "weekly-faction-calls";
    const category = isPublicWorks
      ? "Public Works"
      : isGuild
        ? "Guild Projects"
        : isForum
          ? "Forum Quests"
          : isFaction
            ? "Faction Calls"
            : isDaily
              ? "Daily Signals"
              : "Expanded Play";
    const targetUrl = isPublicWorks
      ? s.proofText
        ? `/community/public-works/${s.proofText}`
        : "/community/public-works"
      : isGuild
        ? s.proofText?.startsWith("guild:")
          ? `/community/guilds/${s.proofText.split(":")[1]}/projects`
          : "/community/guilds/projects"
        : isForum
          ? "/community/forums/quests"
          : isFaction
            ? "/mmo/faction-calls"
            : isDaily
              ? "/mmo/daily-signals"
              : "/mmo/play";

    items.push({
      id: `play_submission:${s.id}`,
      sourceType: "play_submission",
      sourceId: s.id,
      title: isPublicWorks && s.proofText ? `Public Works · ${s.proofText}` : s.prompt.title,
      summary: `${category} submission pending review · ${s.prompt.slug}`,
      safePreview: "Private proof text is not shown in the Archivist feed.",
      status: "pending",
      priority: "normal",
      category,
      createdAt: s.createdAt,
      actorName: actorLabel(s.user.name, s.user.email),
      targetUrl,
      metadata: {
        functionSlug: s.prompt.functionSlug,
        promptSlug: s.prompt.slug,
        taskSlug: s.proofText ?? undefined,
      },
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "request_revision", label: "Request Revision", requiresNote: true },
        { action: "open", label: "Open Source Page" },
      ],
    });
  }

  for (const r of modReports) {
    items.push({
      id: `moderation_report:${r.id}`,
      sourceType: "moderation_report",
      sourceId: r.id,
      title: `${r.targetType} report`,
      summary: r.reason?.slice(0, 160) ?? "Moderation report requires attention",
      status: r.status === "Reviewing" ? "needs_review" : "flagged",
      priority: "high",
      category: "Moderation",
      createdAt: r.createdAt,
      actorName: r.reporter ? actorLabel(r.reporter.name, r.reporter.email) : undefined,
      targetUrl: `/moderation/reports/${r.id}`,
      actions: [{ action: "open", label: "Open Report" }],
    });
  }

  for (const c of communitySubs) {
    items.push({
      id: `community_submission:${c.id}`,
      sourceType: "community_submission",
      sourceId: c.id,
      title: c.title,
      summary: c.description?.slice(0, 160) ?? "Community builder submission",
      status: "pending",
      priority: "normal",
      category: "Community Builder",
      createdAt: c.createdAt,
      actorName: actorLabel(c.author.name, c.author.email),
      targetUrl: "/admin/community",
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "open", label: "Open Community Admin" },
      ],
    });
  }

  for (const v of volunteerResponses) {
    items.push({
      id: `volunteer_response:${v.id}`,
      sourceType: "volunteer_response",
      sourceId: v.id,
      title: v.opportunity.title,
      summary: "Volunteer opportunity response pending review",
      safePreview: "Private response text is not shown in the Archivist feed.",
      status: "pending",
      priority: "normal",
      category: "Volunteer",
      createdAt: v.createdAt,
      actorName: actorLabel(v.user.name, v.user.email),
      targetUrl: `/community/volunteer/opportunities/${v.opportunity.slug}`,
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "open", label: "Open Listing" },
      ],
    });
  }

  for (const listing of volunteerListingsPending) {
    items.push({
      id: `volunteer_listing:${listing.id}`,
      sourceType: "volunteer_listing",
      sourceId: listing.id,
      title: listing.title,
      summary: `${listing.listingType.replace("_", " ")} · ${listing.category.replace(/_/g, " ")} · pending steward review`,
      safePreview: "Private listing body is not shown in the Archivist feed.",
      status: "pending",
      priority: "normal",
      category: "Volunteer Board",
      createdAt: listing.createdAt,
      actorName: actorLabel(listing.creator.name, listing.creator.email),
      targetUrl: `/community/volunteer/listings/${listing.slug}`,
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "request_revision", label: "Request Revision", requiresNote: true },
        { action: "open", label: "Open Listing" },
      ],
    });
  }

  for (const g of guildsPending) {
    items.push({
      id: `guild:${g.id}`,
      sourceType: "guild",
      sourceId: g.id,
      title: g.name,
      summary: g.description?.slice(0, 160) ?? "Guild pending review",
      status: "pending",
      priority: "normal",
      category: "Guilds",
      createdAt: g.createdAt,
      actorName: g.founder ? actorLabel(g.founder.name, g.founder.email) : undefined,
      targetUrl: "/admin/community",
      actions: [{ action: "open", label: "Open Community Admin" }],
    });
  }

  for (const l of loreSubmissions) {
    items.push({
      id: `lore_submission:${l.id}`,
      sourceType: "lore_submission",
      sourceId: l.id,
      title: l.title,
      summary: l.body?.slice(0, 160) ?? "Lore submission awaiting Archivist review",
      status: "needs_review",
      priority: "normal",
      category: "Lore",
      createdAt: l.createdAt,
      actorName: actorLabel(l.author.name, l.author.email),
      targetUrl: "/admin/community",
      actions: [{ action: "open", label: "Open Community Admin" }],
    });
  }

  for (const a of avatarForgePending) {
    items.push({
      id: `avatar_forge_access:${a.id}`,
      sourceType: "avatar_forge_access",
      sourceId: a.id,
      title: "Avatar Forge access request",
      summary: "Pending avatar forge access review",
      status: "pending",
      priority: "normal",
      category: "Avatar Forge",
      createdAt: a.createdAt,
      actorName: actorLabel(a.user.name, a.user.email),
      targetUrl: "/admin/avatar-forge-access",
      actions: [
        { action: "approve", label: "Approve" },
        { action: "reject", label: "Reject", dangerous: true },
        { action: "open", label: "Open Forge Admin" },
      ],
    });
  }

  for (const f of factionRequests) {
    items.push({
      id: `faction_membership:${f.id}`,
      sourceType: "faction_membership",
      sourceId: f.id,
      title: `${f.faction.name} join request`,
      summary: "Faction join request pending admin review",
      status: "pending",
      priority: "normal",
      category: "Factions",
      createdAt: f.createdAt,
      actorName: actorLabel(f.user.name, f.user.email),
      targetUrl: "/admin/faction-requests",
      actions: [{ action: "open", label: "Open Faction Requests" }],
    });
  }

  for (const s of glitchLexiconPending) {
    items.push({
      id: `glitch_lexicon_submission:${s.id}`,
      sourceType: "glitch_lexicon_submission",
      sourceId: s.id,
      title: s.submittedTerm,
      summary: s.suggestedMeaning.slice(0, 160),
      safePreview: "Term suggestion for GL1TCH LEXICON — full review on lexicon admin.",
      status: "pending",
      priority: "normal",
      category: "GL1TCH LEXICON",
      createdAt: s.createdAt,
      actorName: s.user ? actorLabel(s.user.name, s.user.email) : undefined,
      targetUrl: "/admin/gl1tch-lexicon",
      actions: [
        { action: "approve", label: "Approve Term" },
        { action: "reject", label: "Reject", dangerous: true, requiresNote: true },
        { action: "request_revision", label: "Needs Revision", requiresNote: true },
        { action: "open", label: "Open Lexicon Review" },
      ],
    });
  }

  items.sort((a, b) => {
    const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };
    const pd = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (pd !== 0) return pd;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const handledToday = await prisma.auditLog.count({
    where: {
      action: "archivist.action",
      createdAt: { gte: startOfDay },
    },
  });

  const stats: ArchivistFeedStats = {
    total: items.length,
    urgent: items.filter((i) => i.priority === "urgent").length,
    highPriority: items.filter((i) => i.priority === "urgent" || i.priority === "high").length,
    netNeighbors: netNeighbors.length,
    archive: archivePending.length,
    mmoDeadDrops: mmoSubmissions.length,
    missionSubmissions: missionSubmissions.length,
    pendingRewards: pendingRewardGrants.length,
    handledToday,
    moderation: modReports.length,
    community:
      communitySubs.length +
      volunteerResponses.length +
      volunteerListingsPending.length +
      guildsPending.length + loreSubmissions.length,
    media: 0,
    other: avatarForgePending.length + factionRequests.length + glitchLexiconPending.length,
  };

  return { items, stats };
}

export async function getRecentArchivistHandledActions(limit = 20): Promise<ArchivistHandledAction[]> {
  const logs = await prisma.auditLog.findMany({
    where: { action: "archivist.action" },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { actor: { select: { name: true, email: true } } },
  });

  return logs.map((log) => {
    const meta = (log.metadata ?? {}) as Record<string, unknown>;
    return {
      id: log.id,
      actionType: String(meta.archivistAction ?? "action"),
      sourceType: log.targetType ?? "unknown",
      sourceId: log.targetId,
      title: String(meta.title ?? log.targetId ?? "Archivist action"),
      actorName: log.actor?.name ?? log.actor?.email?.split("@")[0] ?? "Archivist",
      createdAt: log.createdAt,
      newStatus: meta.newStatus ? String(meta.newStatus) : undefined,
    };
  });
}
