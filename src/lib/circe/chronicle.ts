import type { CirceEntry } from "@/generated/prisma/client";

export type CirceChronicleDayGroup = {
  localDate: string;
  entries: CirceEntry[];
};

export function groupEntriesByLocalDate(entries: CirceEntry[]): CirceChronicleDayGroup[] {
  const map = new Map<string, CirceEntry[]>();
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
      entries: dayEntries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    }));
}

export function filterChronicleSearch(entries: CirceEntry[], q: string): CirceEntry[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((e) => {
    const hay = [
      e.note,
      e.reflection,
      e.bodyArea,
      e.bodySensation,
      e.emotionalTone,
      e.emotionL1,
      e.emotionL2,
      e.emotionL3,
      e.colorFamily,
      e.regulationType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}

export function entryModeLabel(mode: CirceEntry["entryMode"]): string {
  switch (mode) {
    case "REGULATION":
      return "Regulation";
    case "QUICK_NOTE":
      return "Quick Note";
    default:
      return "Body Check-In";
  }
}
