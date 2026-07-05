import type { CirceEntry, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CirceBodyMapFilter, CircePatternCategory, CirceReviewFilter, CirceReviewQuery } from "@/lib/circe/types";
import { computeBodyMapRows } from "@/lib/circe/body-map";
import { computePatterns } from "@/lib/circe/patterns";
import { getDateRangeForReviewFilter, localDateKey } from "@/lib/circe/date-filters";
import { pickDailyCompanionLine } from "@/lib/circe/reflection";
import { buildTaxonomyTree } from "@/lib/circe/taxonomy";
import { buildAnalyticsSnapshot } from "@/lib/circe/analytics";
import { buildCodexDetail, buildCodexFromTaxonomy, filterCodex, codexL1Families } from "@/lib/circe/codex";
import {
  filterEntriesForStrandRange,
  summarizeStrand,
  toStrandEntry,
  type CirceColorStrandEntry,
  type CirceStrandSummary,
  type StrandRange,
} from "@/lib/circe/color-strands";

const ACTIVE_ENTRY_WHERE = { deletedAt: null } as const;

export { getDateRangeForReviewFilter, localDateKey } from "@/lib/circe/date-filters";

export function getDateRangeForBodyMapFilter(filter: CirceBodyMapFilter): { gte?: Date; lt?: Date } | null {
  const mapped: CirceReviewFilter =
    filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : "all";
  return getDateRangeForReviewFilter(mapped);
}

function buildReviewWhere(userId: string, query: CirceReviewQuery): Prisma.CirceEntryWhereInput {
  const filter = query.filter ?? "all";
  const dateRange = query.localDate ? null : getDateRangeForReviewFilter(filter);

  return {
    userId,
    ...ACTIVE_ENTRY_WHERE,
    ...(query.localDate ? { localDate: query.localDate } : {}),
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
    ...(query.localDate ? { localDate: query.localDate } : {}),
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
  const entryMode = params.entryMode as "BODY_CHECKIN" | "REGULATION" | "QUICK_NOTE" | undefined;

  return {
    filter: filter && ["today", "yesterday", "week", "month", "all"].includes(filter) ? filter : "all",
    localDate: params.localDate || undefined,
    bodyArea: params.bodyArea || undefined,
    bodySensation: params.bodySensation || undefined,
    emotionalTone: params.emotionalTone || undefined,
    emotionL1: params.emotionL1 || undefined,
    colorFamily: params.colorFamily || undefined,
    colorTemperature: params.colorTemperature || undefined,
    intensityMin: Number.isFinite(intensityMin) ? intensityMin : undefined,
    intensityMax: Number.isFinite(intensityMax) ? intensityMax : undefined,
    entryMode:
      entryMode === "BODY_CHECKIN" || entryMode === "REGULATION" || entryMode === "QUICK_NOTE"
        ? entryMode
        : undefined,
    search: params.search || undefined,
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
  const [recent, weekEntries, todayEntriesList] = await Promise.all([
    getRecentCirceEntries(userId, 5),
    listCirceEntriesForUser(userId, "week", 50),
    listCirceEntriesForUser(userId, "today", 50),
  ]);

  const analytics = buildAnalyticsSnapshot(todayEntriesList, weekEntries);
  const bodyToday = todayEntriesList.map((e) => e.bodyArea).find((a) => a && a !== "Skip");

  return {
    todayCount: analytics.entriesToday,
    companionLine: pickDailyCompanionLine(userId, today),
    greeting: analytics.greeting,
    companionLines: analytics.companionLines,
    topBodyAreaToday: bodyToday ?? null,
    topBodyAreaWeek: analytics.topBodyAreaWeek,
    lastReflection: recent.find((e) => e.reflection)?.reflection ?? null,
    regulationToday: analytics.regulationToday,
    strandPreview: analytics.strandPreview,
  };
}

export async function getCirceAnalyticsSnapshot(userId: string) {
  const [todayEntries, weekEntries] = await Promise.all([
    listCirceEntriesForUser(userId, "today", 100),
    listCirceEntriesForUser(userId, "week", 200),
  ]);
  return buildAnalyticsSnapshot(todayEntries, weekEntries);
}

export async function getCirceColorStrands(
  userId: string,
  range: StrandRange = "week",
): Promise<{ entries: CirceColorStrandEntry[]; summary: CirceStrandSummary }> {
  const limit = range === "all" ? 500 : 200;
  const raw = await listCirceEntriesForUser(userId, range === "yesterday" ? "yesterday" : range, limit);
  const filtered = filterEntriesForStrandRange(raw.map(toStrandEntry), range);
  const periodLabel =
    range === "today"
      ? "today"
      : range === "yesterday"
        ? "yesterday"
        : range === "week"
          ? "this week"
          : range === "month"
            ? "this month"
            : "in your records";
  return {
    entries: filtered.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    summary: summarizeStrand(filtered, periodLabel),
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

export async function listCirceEntriesForMonth(userId: string, year: number, month: number) {
  const start = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const endMonth = month === 11 ? 0 : month + 1;
  const endYear = month === 11 ? year + 1 : year;
  const end = `${endYear}-${String(endMonth + 1).padStart(2, "0")}-01`;
  return prisma.circeEntry.findMany({
    where: {
      userId,
      ...ACTIVE_ENTRY_WHERE,
      localDate: { gte: start, lt: end },
    },
    orderBy: { createdAt: "asc" },
    take: 500,
  });
}

export async function getCirceCodexForUser(userId: string, opts?: { l1?: string; q?: string }) {
  const [taxonomy, entries] = await Promise.all([
    prisma.circeEmotionTaxonomy.findMany({
      where: { active: true },
      orderBy: [{ l1: "asc" }, { l2: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.circeEntry.findMany({
      where: { userId, ...ACTIVE_ENTRY_WHERE },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
  ]);
  const built = buildCodexFromTaxonomy(taxonomy, entries);
  const filtered = filterCodex(built, opts ?? {});
  return { entries: filtered, l1Families: codexL1Families(built) };
}

export async function getCirceCodexEntryById(userId: string, taxonomyId: string) {
  const row = await prisma.circeEmotionTaxonomy.findFirst({
    where: { id: taxonomyId, active: true },
  });
  if (!row) return null;
  const entries = await prisma.circeEntry.findMany({
    where: { userId, ...ACTIVE_ENTRY_WHERE },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  return buildCodexDetail(row, entries);
}

