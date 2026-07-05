import type { CirceEntry, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CirceBodyMapFilter, CircePatternCategory, CirceReviewFilter, CirceReviewQuery } from "@/lib/circe/types";
import { computeBodyMapRows } from "@/lib/circe/body-map";
import { computePatterns } from "@/lib/circe/patterns";
import { pickDailyCompanionLine } from "@/lib/circe/reflection";
import { buildTaxonomyTree } from "@/lib/circe/taxonomy";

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

export function getDateRangeForBodyMapFilter(filter: CirceBodyMapFilter): { gte?: Date; lt?: Date } | null {
  const mapped: CirceReviewFilter =
    filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : "all";
  return getDateRangeForReviewFilter(mapped);
}

function buildReviewWhere(userId: string, query: CirceReviewQuery): Prisma.CirceEntryWhereInput {
  const filter = query.filter ?? "all";
  const dateRange = getDateRangeForReviewFilter(filter);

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
    ...(query.bodyArea ? { bodyArea: query.bodyArea } : {}),
    ...(query.bodySensation ? { bodySensation: query.bodySensation } : {}),
    ...(query.emotionalTone ? { emotionalTone: query.emotionalTone } : {}),
    ...(query.emotionL1 ? { emotionL1: query.emotionL1 } : {}),
    ...(query.colorFamily ? { colorFamily: query.colorFamily } : {}),
    ...(query.colorTemperature ? { colorTemperature: query.colorTemperature } : {}),
    ...(query.entryMode ? { entryMode: query.entryMode } : {}),
    ...(query.intensityMin != null || query.intensityMax != null
      ? {
          intensity: {
            ...(query.intensityMin != null ? { gte: query.intensityMin } : {}),
            ...(query.intensityMax != null ? { lte: query.intensityMax } : {}),
          },
        }
      : {}),
  };
}

export function parseCirceReviewQuery(params: Record<string, string | undefined>): CirceReviewQuery {
  const filter = params.filter as CirceReviewFilter | undefined;
  const intensityMin = params.intensityMin ? Number(params.intensityMin) : undefined;
  const intensityMax = params.intensityMax ? Number(params.intensityMax) : undefined;
  const entryMode = params.entryMode as "BODY_CHECKIN" | "REGULATION" | undefined;

  return {
    filter: filter && ["today", "yesterday", "week", "month", "all"].includes(filter) ? filter : "all",
    bodyArea: params.bodyArea || undefined,
    bodySensation: params.bodySensation || undefined,
    emotionalTone: params.emotionalTone || undefined,
    emotionL1: params.emotionL1 || undefined,
    colorFamily: params.colorFamily || undefined,
    colorTemperature: params.colorTemperature || undefined,
    intensityMin: Number.isFinite(intensityMin) ? intensityMin : undefined,
    intensityMax: Number.isFinite(intensityMax) ? intensityMax : undefined,
    entryMode: entryMode === "BODY_CHECKIN" || entryMode === "REGULATION" ? entryMode : undefined,
  };
}

export async function listCirceEntriesForUser(
  userId: string,
  filter: CirceReviewFilter = "all",
  limit = 100,
): Promise<CirceEntry[]> {
  return listCirceEntriesWithQuery(userId, { filter }, limit);
}

export async function listCirceEntriesWithQuery(
  userId: string,
  query: CirceReviewQuery,
  limit = 200,
): Promise<CirceEntry[]> {
  return prisma.circeEntry.findMany({
    where: buildReviewWhere(userId, query),
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function countCirceEntriesWithQuery(userId: string, query: CirceReviewQuery): Promise<number> {
  return prisma.circeEntry.count({ where: buildReviewWhere(userId, query) });
}

export async function getCirceReviewFilterOptions(userId: string) {
  const entries = await prisma.circeEntry.findMany({
    where: { userId, ...ACTIVE_ENTRY_WHERE },
    select: {
      bodyArea: true,
      bodySensation: true,
      emotionalTone: true,
      emotionL1: true,
      colorFamily: true,
      colorTemperature: true,
    },
    take: 500,
    orderBy: { createdAt: "desc" },
  });

  const uniq = (values: (string | null | undefined)[]) =>
    [...new Set(values.filter((v): v is string => Boolean(v && v !== "Skip")))].sort();

  return {
    bodyAreas: uniq(entries.map((e) => e.bodyArea)),
    bodySensations: uniq(entries.map((e) => e.bodySensation)),
    emotionalTones: uniq(entries.map((e) => e.emotionalTone)),
    emotionL1Families: uniq(entries.map((e) => e.emotionL1)),
    colorFamilies: uniq(entries.map((e) => e.colorFamily)),
    colorTemperatures: uniq(entries.map((e) => e.colorTemperature)),
  };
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

export async function getRecentUserColors(userId: string, limit = 12): Promise<string[]> {
  const entries = await prisma.circeEntry.findMany({
    where: { userId, ...ACTIVE_ENTRY_WHERE, colorHex: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { colorHex: true },
  });
  const seen = new Set<string>();
  const colors: string[] = [];
  for (const e of entries) {
    if (!e.colorHex || seen.has(e.colorHex)) continue;
    seen.add(e.colorHex);
    colors.push(e.colorHex);
    if (colors.length >= limit) break;
  }
  return colors;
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

export async function getCircePatternsForUser(
  userId: string,
  filter: CirceReviewFilter = "week",
  category: CircePatternCategory = "all",
) {
  const entries = await listCirceEntriesForUser(userId, filter, 100);
  const periodLabel =
    filter === "today"
      ? "today"
      : filter === "yesterday"
        ? "yesterday"
        : filter === "week"
          ? "this week"
          : filter === "month"
            ? "this month"
            : "in your records";
  return computePatterns(entries, periodLabel, category);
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

export async function getCirceEmotionTaxonomyTree() {
  const rows = await prisma.circeEmotionTaxonomy.findMany({
    where: { active: true },
    orderBy: [{ l1: "asc" }, { l2: "asc" }, { sortOrder: "asc" }],
  });
  return buildTaxonomyTree(rows);
}

export async function getOrCreateCirceSettings(userId: string) {
  return prisma.circeUserSettings.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export { localDateKey };
