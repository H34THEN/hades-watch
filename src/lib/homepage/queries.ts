import type { RoleName } from "@/generated/prisma/client";
import { getPublishedTransmissions } from "@/lib/actions/announcements";
import { getUpcomingEvents } from "@/lib/actions/events";
import { getModerationStats } from "@/lib/actions/moderation";
import { getUserActiveMissions } from "@/lib/actions/mmo";
import { isAdmin, isModerator, isOwner } from "@/lib/auth/roles";
import { isApprovedUser, type SessionUser } from "@/lib/auth/session";
import { getDailyArcaneSignal } from "@/lib/homepage/daily-signal";
import { buildNextActions } from "@/lib/homepage/next-actions";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { getAsclepianAtlasDashboardStats } from "@/lib/arcane-tools/asclepian-atlas/queries";
import type { DiceWalletSummary } from "@/lib/mmo/dice/types";
import { getMmoHubContext } from "@/lib/mmo/hub-queries";
import { prisma } from "@/lib/prisma";
import { getRecentApprovedNetNeighbors } from "@/lib/queries/net-neighbors";

export type CommunitySignal = {
  id: string;
  type: "forum" | "net-neighbor" | "event";
  title: string;
  href: string;
  meta?: string;
};

export type HomepageData = {
  roles: RoleName[];
  context: Awaited<ReturnType<typeof getMmoHubContext>>;
  callsign: string;
  displayTitle: string;
  dailySignal: string;
  nextActions: ReturnType<typeof buildNextActions>;
  activeMissions: Awaited<ReturnType<typeof getUserActiveMissions>>;
  upcomingEvents: Awaited<ReturnType<typeof getUpcomingEvents>>;
  transmissions: Awaited<ReturnType<typeof getPublishedTransmissions>>;
  recentBadge: { name: string; slug: string; awardedAt: Date } | null;
  communitySignals: CommunitySignal[];
  modStats: Awaited<ReturnType<typeof getModerationStats>> | null;
  pendingUserCount: number | null;
  isModerator: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  diceWallet: DiceWalletSummary;
  asclepianAtlasStats: Awaited<ReturnType<typeof getAsclepianAtlasDashboardStats>>;
};

function localDateKey(): string {
  return new Date().toLocaleDateString("en-CA");
}

export async function getHomepageData(user: SessionUser): Promise<HomepageData> {
  const approved = isApprovedUser(user);
  const showMod = isModerator(user.roles);
  const showAdmin = isAdmin(user.roles);
  const showOwner = isOwner(user.roles);

  const [
    context,
    activeMissions,
    upcomingEvents,
    transmissions,
    recentBadgeRow,
    hasProfileWorld,
    communityThreads,
    netNeighbors,
    modStats,
    pendingUserCount,
    diceWallet,
    asclepianAtlasStats,
  ] = await Promise.all([
    getMmoHubContext(user),
    getUserActiveMissions(user.id),
    getUpcomingEvents(user.roles, 5),
    getPublishedTransmissions(user.roles),
    prisma.userBadge.findFirst({
      where: { userId: user.id },
      orderBy: { awardedAt: "desc" },
      include: { badge: { select: { name: true, slug: true } } },
    }),
    userHasProfileWorld(user.id),
    approved
      ? prisma.forumThread.findMany({
          where: { status: "ACTIVE" },
          orderBy: { lastActivityAt: "desc" },
          take: 4,
          select: {
            id: true,
            title: true,
            slug: true,
            category: { select: { slug: true, name: true } },
          },
        })
      : Promise.resolve([]),
    approved ? getRecentApprovedNetNeighbors(3) : Promise.resolve([]),
    showMod ? getModerationStats() : Promise.resolve(null),
    showAdmin
      ? prisma.user.count({ where: { accountStatus: "Pending", disabled: false, banned: false } })
      : Promise.resolve(null),
    getDiceWalletSummary(user.id),
    getAsclepianAtlasDashboardStats(user.id),
  ]);

  const callsign =
    context.character?.callsign ?? user.name ?? user.email.split("@")[0] ?? "Operative";

  const displayTitle = context.character?.archetype ?? "Field Operative";

  const communitySignals: CommunitySignal[] = [
    ...communityThreads.map((t) => ({
      id: `thread-${t.id}`,
      type: "forum" as const,
      title: t.title,
      href: `/community/threads/${t.slug}`,
      meta: t.category.name,
    })),
    ...netNeighbors.map((n) => ({
      id: `nn-${n.id}`,
      type: "net-neighbor" as const,
      title: n.title,
      href: "/net-neighbors",
      meta: "Net Neighbor",
    })),
  ].slice(0, 6);

  return {
    roles: user.roles,
    context,
    callsign,
    displayTitle,
    dailySignal: getDailyArcaneSignal(user.id, localDateKey()),
    nextActions: buildNextActions({
      context,
      hasProfileWorld,
      unreadTransmissionCount: transmissions.length,
      hasUpcomingEvent: upcomingEvents.length > 0,
      isPending: !approved,
    }),
    activeMissions,
    upcomingEvents,
    transmissions,
    recentBadge: recentBadgeRow
      ? {
          name: recentBadgeRow.badge.name,
          slug: recentBadgeRow.badge.slug,
          awardedAt: recentBadgeRow.awardedAt,
        }
      : null,
    communitySignals,
    modStats,
    pendingUserCount,
    diceWallet,
    asclepianAtlasStats,
    isModerator: showMod,
    isAdmin: showAdmin,
    isOwner: showOwner,
  };
}

async function userHasProfileWorld(userId: string): Promise<boolean> {
  const row = await prisma.profileWorld.findFirst({
    where: { userId },
    select: { id: true },
  });
  return !!row;
}
