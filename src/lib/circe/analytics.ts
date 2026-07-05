import type { CirceEntry } from "@/generated/prisma/client";
import { summarizeStrand, toStrandEntry, type CirceColorStrandEntry } from "@/lib/circe/color-strands";
import { supportAnalyticsFromEntries } from "@/lib/circe/support-patterns";

export type CirceAnalyticsSnapshot = {
  entriesToday: number;
  entriesWeek: number;
  regulationToday: number;
  regulationWeek: number;
  mostUsedSupportTool: string | null;
  lastSupportTool: string | null;
  linkedSupportToday: number;
  helpfulnessCounts: {
    yes: number;
    a_little: number;
    not_sure: number;
    not_today: number;
  };
  topBodyAreaWeek: string | null;
  topEmotionL1Week: string | null;
  topColorFamilyWeek: string | null;
  strongIntensityWeek: number;
  strandPreview: CirceColorStrandEntry[];
  bodyMapTop: { bodyArea: string; count: number } | null;
  greeting: string;
  companionLines: string[];
};

function timeOfDayGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good morning.";
  if (h >= 12 && h < 17) return "Good afternoon.";
  if (h >= 17 && h < 22) return "Good evening.";
  return "Good night.";
}

function tallyField(entries: CirceEntry[], field: keyof CirceEntry): string | null {
  const map = new Map<string, number>();
  for (const e of entries) {
    const v = e[field];
    if (typeof v !== "string" || !v || v === "Skip") continue;
    map.set(v, (map.get(v) ?? 0) + 1);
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

export function buildAnalyticsSnapshot(
  todayEntries: CirceEntry[],
  weekEntries: CirceEntry[],
): CirceAnalyticsSnapshot {
  const support = supportAnalyticsFromEntries(weekEntries, todayEntries);
  const strongIntensityWeek = weekEntries.filter((e) => (e.intensity ?? 0) >= 8).length;

  const bodyCounts = new Map<string, number>();
  for (const e of weekEntries) {
    if (!e.bodyArea || e.bodyArea === "Skip") continue;
    bodyCounts.set(e.bodyArea, (bodyCounts.get(e.bodyArea) ?? 0) + 1);
  }
  let bodyMapTop: { bodyArea: string; count: number } | null = null;
  for (const [bodyArea, count] of bodyCounts) {
    if (!bodyMapTop || count > bodyMapTop.count) bodyMapTop = { bodyArea, count };
  }

  const strandEntries = weekEntries
    .filter((e) => e.colorHex)
    .slice(0, 12)
    .map(toStrandEntry)
    .reverse();

  const summary = summarizeStrand(weekEntries.map(toStrandEntry), "this week");
  const companionLines: string[] = [];

  if (todayEntries.length === 0) {
    companionLines.push("No entry yet today. Quiet records are allowed.");
  } else {
    companionLines.push(
      `${todayEntries.length} entr${todayEntries.length === 1 ? "y" : "ies"} today. Your body has been heard.`,
    );
  }

  const topBody = tallyField(weekEntries, "bodyArea");
  if (topBody && (bodyCounts.get(topBody) ?? 0) >= 2) {
    companionLines.push(`${topBody} appeared ${bodyCounts.get(topBody)} times this week. This is only an observation.`);
  }

  if (strandEntries.length > 0) {
    companionLines.push("Your recent color strand is ready. Only you decide what it means.");
  }

  if (support.regulationToday > 0) {
    companionLines.push(
      `Regulation was used ${support.regulationToday} time${support.regulationToday === 1 ? "" : "s"} today.`,
    );
    if (support.linkedSupportToday > 0) {
      companionLines.push("You returned to support.");
    }
  } else {
    companionLines.push("No support session saved today. Nothing is wrong.");
  }

  if (support.lastSupportTool) {
    companionLines.push(`${support.lastSupportTool} was your latest support tool. This is only an observation.`);
  }

  return {
    entriesToday: todayEntries.length,
    entriesWeek: weekEntries.length,
    regulationToday: support.regulationToday,
    regulationWeek: support.regulationWeek,
    mostUsedSupportTool: support.mostUsedTool,
    lastSupportTool: support.lastSupportTool,
    linkedSupportToday: support.linkedSupportToday,
    helpfulnessCounts: support.helpfulnessCounts,
    topBodyAreaWeek: topBody,
    topEmotionL1Week: tallyField(weekEntries, "emotionL1"),
    topColorFamilyWeek: summary.dominantColorFamily,
    strongIntensityWeek,
    strandPreview: strandEntries,
    bodyMapTop,
    greeting: timeOfDayGreeting(),
    companionLines,
  };
}
