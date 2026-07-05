import type { CirceEntry, CirceEntryMode } from "@/generated/prisma/client";
import type { CirceReviewFilter } from "@/lib/circe/types";
import { getDateRangeForReviewFilter } from "@/lib/circe/date-filters";

export type CirceColorStrandEntry = {
  id: string;
  createdAt: Date;
  localDate: string | null;
  colorHex: string | null;
  colorFamily: string | null;
  colorTemperature: string | null;
  colorBrightnessLabel: string | null;
  colorSaturationLabel: string | null;
  bodyArea: string | null;
  bodySensation: string | null;
  intensity: number | null;
  emotionL1: string | null;
  emotionL2: string | null;
  emotionL3: string | null;
  emotionalTone: string | null;
  entryMode: CirceEntryMode;
  reflection: string | null;
};

export type CirceStrandDayGroup = {
  localDate: string;
  entries: CirceColorStrandEntry[];
};

export type CirceStrandSummary = {
  totalEntries: number;
  entriesWithColor: number;
  entriesWithoutColor: number;
  dominantColorFamily: string | null;
  colorFamilyCounts: { family: string; count: number }[];
  temperatureCounts: { temperature: string; count: number }[];
  brightnessCounts: { label: string; count: number }[];
  saturationCounts: { label: string; count: number }[];
  strongestIntensity: number | null;
  topBodyArea: string | null;
  observations: string[];
};

export function toStrandEntry(entry: CirceEntry): CirceColorStrandEntry {
  return {
    id: entry.id,
    createdAt: entry.createdAt,
    localDate: entry.localDate,
    colorHex: entry.colorHex,
    colorFamily: entry.colorFamily,
    colorTemperature: entry.colorTemperature,
    colorBrightnessLabel: entry.colorBrightnessLabel,
    colorSaturationLabel: entry.colorSaturationLabel,
    bodyArea: entry.bodyArea,
    bodySensation: entry.bodySensation,
    intensity: entry.intensity,
    emotionL1: entry.emotionL1,
    emotionL2: entry.emotionL2,
    emotionL3: entry.emotionL3,
    emotionalTone: entry.emotionalTone,
    entryMode: entry.entryMode,
    reflection: entry.reflection,
  };
}

export function groupEntriesByDay(entries: CirceColorStrandEntry[]): CirceStrandDayGroup[] {
  const map = new Map<string, CirceColorStrandEntry[]>();
  for (const e of entries) {
    const key = e.localDate ?? e.createdAt.toISOString().slice(0, 10);
    const list = map.get(key) ?? [];
    list.push(e);
    map.set(key, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([localDate, dayEntries]) => ({
      localDate,
      entries: dayEntries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    }));
}

function tally(values: (string | null | undefined)[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const v of values) {
    if (!v) continue;
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return m;
}

function topFromMap(map: Map<string, number>): string | null {
  let best: string | null = null;
  let count = 0;
  for (const [k, c] of map) {
    if (c > count) {
      count = c;
      best = k;
    }
  }
  return best;
}

export function summarizeStrand(entries: CirceColorStrandEntry[], _periodLabel: string): CirceStrandSummary {
  const withColor = entries.filter((e) => e.colorHex);
  const withoutColor = entries.length - withColor.length;

  const familyMap = tally(withColor.map((e) => e.colorFamily));
  const tempMap = tally(withColor.map((e) => e.colorTemperature));
  const brightMap = tally(withColor.map((e) => e.colorBrightnessLabel));
  const satMap = tally(withColor.map((e) => e.colorSaturationLabel));
  const bodyMap = tally(entries.map((e) => e.bodyArea).filter((a) => a && a !== "Skip"));

  const dominant = topFromMap(familyMap);
  const topBody = topFromMap(bodyMap);
  const strongest = entries.reduce((max, e) => Math.max(max, e.intensity ?? 0), 0);

  const observations: string[] = [];
  if (dominant) {
    const c = familyMap.get(dominant) ?? 0;
    observations.push(`${dominant} appeared ${c} time${c === 1 ? "" : "s"} in this range.`);
  }
  const cool = tempMap.get("cool") ?? 0;
  const warm = tempMap.get("warm") ?? 0;
  if (cool > warm && cool >= 2) observations.push("Cool colors appeared most often.");
  else if (warm > cool && warm >= 2) observations.push("Warm colors appeared most often.");

  const muted = satMap.get("muted") ?? 0;
  if (muted >= 3) observations.push(`Muted colors appeared ${muted} times.`);

  if (strongest >= 8) observations.push(`Strongest saved signal: ${strongest}.`);
  if (topBody) {
    const c = bodyMap.get(topBody) ?? 0;
    if (c >= 2) observations.push(`${topBody} appeared most often in this range (${c}×).`);
  }
  if (withoutColor > 0) {
    observations.push(`${withoutColor} entr${withoutColor === 1 ? "y" : "ies"} had no color selected.`);
  }

  return {
    totalEntries: entries.length,
    entriesWithColor: withColor.length,
    entriesWithoutColor: withoutColor,
    dominantColorFamily: dominant,
    colorFamilyCounts: [...familyMap.entries()]
      .map(([family, count]) => ({ family, count }))
      .sort((a, b) => b.count - a.count),
    temperatureCounts: [...tempMap.entries()].map(([temperature, count]) => ({ temperature, count })),
    brightnessCounts: [...brightMap.entries()].map(([label, count]) => ({ label, count })),
    saturationCounts: [...satMap.entries()].map(([label, count]) => ({ label, count })),
    strongestIntensity: strongest > 0 ? strongest : null,
    topBodyArea: topBody,
    observations,
  };
}

export function strandAccessibleLabel(entry: CirceColorStrandEntry): string {
  const time = entry.createdAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const parts = [`Entry from ${time}.`];
  if (entry.colorSaturationLabel && entry.colorFamily) {
    parts.push(`${entry.colorSaturationLabel} ${entry.colorFamily}.`);
  } else if (entry.colorHex) parts.push(`Color ${entry.colorHex}.`);
  if (entry.intensity != null) parts.push(`Intensity ${entry.intensity}.`);
  if (entry.bodyArea) parts.push(`${entry.bodyArea}${entry.bodySensation ? `, ${entry.bodySensation}` : ""}.`);
  const tone = entry.emotionL3 ?? entry.emotionalTone ?? entry.emotionL1;
  if (tone) parts.push(`Tone: ${tone}.`);
  return parts.join(" ");
}

export type StrandRange = CirceReviewFilter;

export function filterEntriesForStrandRange<T extends { createdAt: Date }>(
  entries: T[],
  range: StrandRange,
): T[] {
  const dr = getDateRangeForReviewFilter(range);
  if (!dr) return entries;
  return entries.filter((e) => {
    const t = e.createdAt.getTime();
    if (dr.gte && t < dr.gte.getTime()) return false;
    if (dr.lt && t >= dr.lt.getTime()) return false;
    return true;
  });
}

export function last7DayKeys(): string[] {
  const keys: string[] = [];
  const d = new Date();
  for (let i = 0; i < 7; i++) {
    const copy = new Date(d);
    copy.setDate(copy.getDate() - i);
    keys.push(copy.toISOString().slice(0, 10));
  }
  return keys.reverse();
}
