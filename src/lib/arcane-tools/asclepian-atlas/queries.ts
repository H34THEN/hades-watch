import type { AsclepianAtlasEntry } from "@/generated/prisma/client";
import { DEFAULT_ASCLEPIAN_ATLAS_SETTINGS, mergeAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/default-settings";
import { computePatternSummary, summarizeEntry } from "@/lib/arcane-tools/asclepian-atlas/patterns";
import type { AsclepianAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/types";
import { prisma } from "@/lib/prisma";

const entryWhere = (userId: string) => ({
  userId,
  deletedAt: null,
});

export async function getOrCreateAsclepianAtlasSettings(userId: string): Promise<AsclepianAtlasSettings> {
  const row = await prisma.asclepianAtlasSettings.upsert({
    where: { userId },
    create: { userId, settingsJson: DEFAULT_ASCLEPIAN_ATLAS_SETTINGS },
    update: {},
  });
  return mergeAtlasSettings(row.settingsJson);
}

export async function getAsclepianAtlasEntryForUser(userId: string, entryId: string) {
  return prisma.asclepianAtlasEntry.findFirst({
    where: { id: entryId, ...entryWhere(userId) },
  });
}

export type AsclepianHistoryFilters = {
  checkInType?: string;
  markerType?: string;
  bodyRegion?: string;
  markedForReview?: boolean;
  from?: Date;
  to?: Date;
  limit?: number;
};

export async function listAsclepianAtlasEntries(userId: string, filters: AsclepianHistoryFilters = {}) {
  const rows = await prisma.asclepianAtlasEntry.findMany({
    where: {
      ...entryWhere(userId),
      ...(filters.checkInType ? { checkInType: filters.checkInType } : {}),
      ...(filters.markedForReview !== undefined ? { markedForReview: filters.markedForReview } : {}),
      ...(filters.from || filters.to
        ? {
            createdAt: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: filters.limit ?? 100,
  });

  let filtered = rows;
  if (filters.markerType || filters.bodyRegion) {
    filtered = rows.filter((entry) => {
      const markers = Array.isArray(entry.markersJson) ? (entry.markersJson as { markerType?: string; bodyRegion?: string }[]) : [];
      if (filters.markerType && !markers.some((m) => m.markerType === filters.markerType)) return false;
      if (filters.bodyRegion && !markers.some((m) => m.bodyRegion === filters.bodyRegion)) return false;
      return true;
    });
  }

  return filtered.map(summarizeEntry);
}

export async function getAsclepianAtlasDashboardStats(userId: string) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [recent, weekEntries, reviewCount] = await Promise.all([
    prisma.asclepianAtlasEntry.findFirst({
      where: entryWhere(userId),
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    }),
    prisma.asclepianAtlasEntry.findMany({
      where: { ...entryWhere(userId), createdAt: { gte: weekAgo } },
      select: { markersJson: true },
    }),
    prisma.asclepianAtlasEntry.count({
      where: { ...entryWhere(userId), markedForReview: true },
    }),
  ]);

  const weekMarkerCount = weekEntries.reduce((sum, e) => {
    const n = Array.isArray(e.markersJson) ? e.markersJson.length : 0;
    return sum + n;
  }, 0);

  return {
    latestEntryDate: recent?.createdAt ?? null,
    weekMarkerCount,
    markedForReviewCount: reviewCount,
    weekEntryCount: weekEntries.length,
  };
}

export async function getAsclepianPatternSummaryForUser(userId: string) {
  const entries = await prisma.asclepianAtlasEntry.findMany({
    where: entryWhere(userId),
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return computePatternSummary(entries);
}

export async function deleteAllAsclepianAtlasData(userId: string) {
  await prisma.$transaction([
    prisma.asclepianAtlasExport.deleteMany({ where: { userId } }),
    prisma.asclepianAtlasEntry.updateMany({
      where: { userId, deletedAt: null },
      data: { deletedAt: new Date() },
    }),
  ]);
}

export type { AsclepianAtlasEntry };
