import type { CirceEntry } from "@/generated/prisma/client";
import { localDateKey } from "@/lib/circe/date-filters";

export type CirceCalendarDay = {
  localDate: string;
  dayOfMonth: number;
  inMonth: boolean;
  isToday: boolean;
  entries: CirceEntry[];
};

export type CirceCalendarDaySummary = {
  localDate: string;
  entries: CirceEntry[];
  topBodyArea: string | null;
  strongestIntensity: number | null;
  regulationCount: number;
  colorHexes: string[];
};

function tallyBody(entries: CirceEntry[]): string | null {
  const map = new Map<string, number>();
  for (const e of entries) {
    if (!e.bodyArea || e.bodyArea === "Skip") continue;
    map.set(e.bodyArea, (map.get(e.bodyArea) ?? 0) + 1);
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

export function summarizeCalendarDay(entries: CirceEntry[]): CirceCalendarDaySummary {
  const sorted = [...entries].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return {
    localDate: sorted[0]?.localDate ?? localDateKey(new Date()),
    entries: sorted,
    topBodyArea: tallyBody(entries),
    strongestIntensity: entries.reduce((m, e) => Math.max(m, e.intensity ?? 0), 0) || null,
    regulationCount: entries.filter((e) => e.entryMode === "REGULATION").length,
    colorHexes: sorted.map((e) => e.colorHex).filter((c): c is string => Boolean(c)),
  };
}

export function buildMonthCalendar(year: number, month: number, entries: CirceEntry[]): CirceCalendarDay[] {
  const today = localDateKey(new Date());
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDate = new Map<string, CirceEntry[]>();
  for (const e of entries) {
    const key = e.localDate ?? e.createdAt.toISOString().slice(0, 10);
    const list = byDate.get(key) ?? [];
    list.push(e);
    byDate.set(key, list);
  }

  const cells: CirceCalendarDay[] = [];

  for (let i = 0; i < startPad; i++) {
    cells.push({ localDate: "", dayOfMonth: 0, inMonth: false, isToday: false, entries: [] });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({
      localDate: key,
      dayOfMonth: d,
      inMonth: true,
      isToday: key === today,
      entries: byDate.get(key) ?? [],
    });
  }

  return cells;
}

export function parseMonthParam(raw?: string): { year: number; month: number } {
  const now = new Date();
  if (!raw || !/^\d{4}-\d{2}$/.test(raw)) {
    return { year: now.getFullYear(), month: now.getMonth() };
  }
  const [y, m] = raw.split("-").map(Number);
  return { year: y, month: m - 1 };
}

export function monthParam(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
