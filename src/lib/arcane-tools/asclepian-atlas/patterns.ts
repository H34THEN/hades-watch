import type { AsclepianAtlasEntry } from "@/generated/prisma/client";
import { checkInTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/check-in-types";
import { bodyRegionLabel } from "@/lib/arcane-tools/asclepian-atlas/body-regions";
import { contextTagLabel } from "@/lib/arcane-tools/asclepian-atlas/context-tags";
import { markerTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/marker-types";
import type { AsclepianMarker, AsclepianPatternSummary } from "@/lib/arcane-tools/asclepian-atlas/types";

export function parseMarkersFromEntry(entry: AsclepianAtlasEntry): AsclepianMarker[] {
  const raw = entry.markersJson;
  if (!Array.isArray(raw)) return [];
  return raw as AsclepianMarker[];
}

export function parseContextTags(entry: AsclepianAtlasEntry): string[] {
  const raw = entry.contextTagsJson;
  if (!Array.isArray(raw)) return [];
  return raw.filter((t): t is string => typeof t === "string");
}

export function summarizeEntry(entry: AsclepianAtlasEntry) {
  const markers = parseMarkersFromEntry(entry);
  const intensities = markers.map((m) => m.intensity);
  const typeCounts = new Map<string, number>();
  for (const m of markers) {
    typeCounts.set(m.markerType, (typeCounts.get(m.markerType) ?? 0) + 1);
  }
  const topMarkerTypes = [...typeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => markerTypeLabel(t));

  return {
    id: entry.id,
    title: entry.title,
    checkInType: entry.checkInType,
    markerCount: markers.length,
    topMarkerTypes,
    highestIntensity: intensities.length ? Math.max(...intensities) : 0,
    averageIntensity: intensities.length
      ? intensities.reduce((a, b) => a + b, 0) / intensities.length
      : 0,
    contextTags: parseContextTags(entry),
    notePreview: entry.overallNotes?.slice(0, 120) ?? null,
    markedForReview: entry.markedForReview,
    createdAt: entry.createdAt,
  };
}

export function computePatternSummary(entries: AsclepianAtlasEntry[]): AsclepianPatternSummary {
  const allMarkers = entries.flatMap(parseMarkersFromEntry);
  const regionCounts = new Map<string, number>();
  const typeCounts = new Map<string, { count: number; intensitySum: number }>();
  const tagCounts = new Map<string, number>();

  for (const m of allMarkers) {
    regionCounts.set(m.bodyRegion, (regionCounts.get(m.bodyRegion) ?? 0) + 1);
    const tc = typeCounts.get(m.markerType) ?? { count: 0, intensitySum: 0 };
    tc.count += 1;
    tc.intensitySum += m.intensity;
    typeCounts.set(m.markerType, tc);
  }

  for (const e of entries) {
    for (const tag of parseContextTags(e)) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const entrySummaries = entries.map(summarizeEntry);
  const highestIntensityEntries = [...entrySummaries]
    .sort((a, b) => b.highestIntensity - a.highestIntensity)
    .slice(0, 5)
    .map((s) => ({
      id: s.id,
      title: s.title,
      intensity: s.highestIntensity,
      createdAt: s.createdAt,
    }));

  return {
    totalEntries: entries.length,
    totalMarkers: allMarkers.length,
    mostFrequentRegions: [...regionCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([region, count]) => ({ region: bodyRegionLabel(region), count })),
    mostFrequentMarkerTypes: [...typeCounts.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 8)
      .map(([type, data]) => ({
        type,
        label: markerTypeLabel(type),
        count: data.count,
        avgIntensity: data.count ? data.intensitySum / data.count : 0,
      })),
    contextTagCounts: [...tagCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag: contextTagLabel(tag), count })),
    markedForReviewCount: entries.filter((e) => e.markedForReview).length,
    highestIntensityEntries,
    hasEnoughData: entries.length >= 2,
  };
}

export function checkInTypeDisplay(id: string): string {
  return checkInTypeLabel(id);
}
