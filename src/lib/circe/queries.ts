import type { CirceEntry, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CirceBodyMapFilter, CirceReviewFilter } from "@/lib/circe/types";
import { computeBodyMapRows } from "@/lib/circe/body-map";
import { computePatterns } from "@/lib/circe/patterns";
import { pickDailyCompanionLine } from "@/lib/circe/reflection";

const ACTIVE_ENTRY_WHERE = { deletedAt: null } as const;

function startOfLocalDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDateRangeForReviewFilter(filter: CirceReviewFilter): { gte?: Date; lt?: Date } | null {
  const now = new Date();
  const todayStart = startOfLocalDay(now);

  switch (filter) {
    case "today":
      return { gte: todayStart };
    case "yesterday": {
      const yStart = new Date(todayStart);
      yStart.setDate(yStart.getDate() - 1);
      return { gte: yStart, lt: todayStart };
    }
    case "week": {
      const weekStart = new Date(todayStart);
      weekStart.setDate(weekStart.getDate() - 7);
      return { gte: weekStart };
    }
    case "month": {
      const monthStart = new Date(todayStart);
      monthStart.setDate(monthStart.getDate() - 30);
      return { gte: monthStart };
    }
    case "all":
      return null;
    default:
      return null;
  }
}

export function getDateRangeForBodyMapFilter(filter: CirceBodyMapFilter): { gte?: Date } | null {
  const mapped: CirceReviewFilter =
    filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : "all";
  return getDateRangeForReviewFilter(mapped);
}

function entryWhere(userId: string, dateRange: { gte?: Date; lt?: Date } | null): Prisma.CirceEntryWhereInput {
  return {
    userId,
    ...ACTIVE_ENTRY_WHERE,
    ...(dateRange
      ? {
          createdAt: {
            ...(dateRange.gte ? { gte: dateRange.gte } : {}),
            ...(dateRange.lt ? { lt: dateRange.lt } : {}),
          },
        }
      : {}),
  };
}

export async function listCirceEntriesForUser(
  userId: string,
  filter: CirceReviewFilter = "all",
  limit = 100,
): Promise<CirceEntry[]> {
  return prisma.circeEntry.findMany({
    where: entryWhere(userId, getDateRangeForReviewFilter(filter)),
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getCirceEntryForUser(userId: string, entryId: string): Promise<CirceEntry | null> {
  return prisma.circeEntry.findFirst({
    where: { id: entryId, userId, ...ACTIVE_ENTRY_WHERE },
  });
}

export async function getCirceTodayCount(userId: string): Promise<number> {
  const today = localDateKey(new Date());
  return prisma.circeEntry.count({
    where: { userId, localDate: today, ...ACTIVE_ENTRY_WHERE },
  });
}

export async function getRecentCirceEntries(userId: string, limit = 14): Promise<CirceEntry[]> {
  return prisma.circeEntry.findMany({
    where: { userId, ...ACTIVE_ENTRY_WHERE },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getCirceHomeSummary(userId: string) {
  const today = localDateKey(new Date());
  const [todayCount, recent, weekEntries] = await Promise.all([
    getCirceTodayCount(userId),
    getRecentCirceEntries(userId, 5),
    listCirceEntriesForUser(userId, "week", 50),
  ]);

  const todayEntries = weekEntries.filter((e) => e.localDate === today);
  const bodyToday = todayEntries.map((e) => e.bodyArea).find((a) => a && a !== "Skip");
  const bodyWeekCounts = new Map<string, number>();
  for (const e of weekEntries) {
    if (!e.bodyArea || e.bodyArea === "Skip") continue;
    bodyWeekCounts.set(e.bodyArea, (bodyWeekCounts.get(e.bodyArea) ?? 0) + 1);
  }
  let topBodyAreaWeek: string | null = null;
  let topCount = 0;
  for (const [area, count] of bodyWeekCounts) {
    if (count > topCount) {
      topCount = count;
      topBodyAreaWeek = area;
    }
  }

  return {
    todayCount,
    companionLine: pickDailyCompanionLine(userId, today),
    topBodyAreaToday: bodyToday ?? null,
    topBodyAreaWeek: topBodyAreaWeek,
    lastReflection: recent.find((e) => e.reflection)?.reflection ?? null,
  };
}

export async function getCircePatternsForUser(userId: string) {
  const weekEntries = await listCirceEntriesForUser(userId, "week", 50);
  return computePatterns(weekEntries, "this week");
}

export async function getCirceBodyMapForUser(userId: string, filter: CirceBodyMapFilter) {
  const entries = await listCirceEntriesForUser(
    userId,
    filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : "all",
    200,
  );
  return computeBodyMapRows(entries);
}

export async function getCirceColorPresets() {
  return prisma.circeColorPreset.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getCirceRegulationTools() {
  return prisma.circeRegulationTool.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getOrCreateCirceSettings(userId: string) {
  return prisma.circeUserSettings.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export { localDateKey };
