import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceBlanketMode } from "@/lib/circe/display-settings";
import { groupEntriesByLocalDate } from "@/lib/circe/chronicle";

export type CirceBlanketCell = {
  id: string;
  colorHex: string | null;
  localDate?: string;
  intensity?: number | null;
  entryMode?: CirceEntry["entryMode"];
  href?: string;
  label: string;
};

function dominantFamily(entries: CirceEntry[]): string | null {
  const map = new Map<string, number>();
  for (const e of entries) {
    if (!e.colorFamily) continue;
    map.set(e.colorFamily, (map.get(e.colorFamily) ?? 0) + 1);
  }
  let best: string | null = null;
  let max = 0;
  for (const [k, c] of map) {
    if (c > max) {
      max = c;
      best = k;
    }
  }
  return best;
}

function familyToNeutralHex(family: string | null): string | null {
  const palette: Record<string, string> = {
    purple: "#6B46C1",
    blue: "#3182CE",
    green: "#38A169",
    red: "#E53E3E",
    orange: "#DD6B20",
    yellow: "#D69E2E",
    pink: "#D53F8C",
    cyan: "#00B5D8",
    gray: "#718096",
  };
  return family ? (palette[family] ?? "#4A5568") : null;
}

export function buildMoodBlanket(
  entries: CirceEntry[],
  mode: CirceBlanketMode,
): CirceBlanketCell[] {
  if (mode === "entry_cells") {
    return [...entries]
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((e) => ({
        id: e.id,
        colorHex: e.colorHex,
        localDate: e.localDate ?? undefined,
        intensity: e.intensity,
        entryMode: e.entryMode,
        href: `/arcane-tools/circe/review/${e.id}`,
        label: `Entry ${new Date(e.createdAt).toLocaleString()}`,
      }));
  }

  const days = groupEntriesByLocalDate(entries);
  const cells: CirceBlanketCell[] = [];
  for (const day of days) {
    const sorted = [...day.entries].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    if (sorted.length === 0) {
      cells.push({
        id: `empty-${day.localDate}`,
        colorHex: null,
        localDate: day.localDate,
        label: "Quiet day",
      });
      continue;
    }

    let pick: CirceEntry | null = null;
    if (mode === "daily_first") pick = sorted[0];
    else if (mode === "daily_last") pick = sorted[sorted.length - 1];
    else if (mode === "daily_dominant_family") {
      const fam = dominantFamily(sorted);
      pick = sorted.find((e) => e.colorFamily === fam) ?? sorted[sorted.length - 1];
    } else if (mode === "daily_strongest_intensity") {
      pick = sorted.reduce((best, e) => ((e.intensity ?? 0) > (best.intensity ?? 0) ? e : best), sorted[0]);
    }

    const hex = pick?.colorHex ?? familyToNeutralHex(dominantFamily(sorted)) ?? null;

    cells.push({
      id: `day-${day.localDate}`,
      colorHex: hex,
      localDate: day.localDate,
      intensity: pick?.intensity,
      entryMode: pick?.entryMode,
      href: `/arcane-tools/circe/review?localDate=${day.localDate}`,
      label: `${day.localDate} · ${sorted.length} entr${sorted.length === 1 ? "y" : "ies"}`,
    });
  }
  return cells;
}

export function filterSignalCards(
  entries: CirceEntry[],
  opts: {
    emotionL1?: string;
    bodyArea?: string;
    colorFamily?: string;
    intensityMin?: number;
  },
): CirceEntry[] {
  return entries.filter((e) => {
    if (opts.emotionL1 && e.emotionL1 !== opts.emotionL1) return false;
    if (opts.bodyArea && e.bodyArea !== opts.bodyArea) return false;
    if (opts.colorFamily && e.colorFamily !== opts.colorFamily) return false;
    if (opts.intensityMin != null && (e.intensity ?? 0) < opts.intensityMin) return false;
    return true;
  });
}
