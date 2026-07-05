import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceBodyMapRow } from "@/lib/circe/types";

type EntrySlice = Pick<CirceEntry, "bodyArea" | "intensity">;

export function computeBodyMapRows(entries: EntrySlice[]): CirceBodyMapRow[] {
  const byArea = new Map<
    string,
    { count: number; maxIntensity: number; sumIntensity: number; intensityCount: number; highIntensityCount: number }
  >();

  for (const entry of entries) {
    const area = entry.bodyArea;
    if (!area || area === "Skip" || area === "Not Sure") continue;
    const row = byArea.get(area) ?? {
      count: 0,
      maxIntensity: 0,
      sumIntensity: 0,
      intensityCount: 0,
      highIntensityCount: 0,
    };
    row.count += 1;
    if (entry.intensity != null) {
      row.maxIntensity = Math.max(row.maxIntensity, entry.intensity);
      row.sumIntensity += entry.intensity;
      row.intensityCount += 1;
      if (entry.intensity >= 8) row.highIntensityCount += 1;
    }
    byArea.set(area, row);
  }

  const rows: CirceBodyMapRow[] = [];
  for (const [bodyArea, stats] of byArea) {
    const score = stats.count + stats.highIntensityCount;
    rows.push({
      bodyArea,
      count: stats.count,
      maxIntensity: stats.maxIntensity,
      avgIntensity: stats.intensityCount > 0 ? stats.sumIntensity / stats.intensityCount : 0,
      highIntensityCount: stats.highIntensityCount,
      score,
    });
  }

  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.count !== a.count) return b.count - a.count;
    return b.maxIntensity - a.maxIntensity;
  });

  return rows;
}

export function maxScore(rows: CirceBodyMapRow[]): number {
  return rows.reduce((max, r) => Math.max(max, r.score), 1);
}
