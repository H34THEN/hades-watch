import type { CirceEntry } from "@/generated/prisma/client";
import { regulationToolLabel } from "@/lib/circe/regulation-sessions";

export type CirceSupportPattern = {
  type:
    | "tool_count"
    | "tool_after_body_area"
    | "tool_after_tone"
    | "helpfulness"
    | "strong_intensity_support";
  title: string;
  body: string;
  count?: number;
  disclaimer: "This is only an observation.";
  reviewHref?: string;
};

function regulationSessions(entries: CirceEntry[]): CirceEntry[] {
  return entries.filter((e) => e.entryMode === "REGULATION");
}

function checkIns(entries: CirceEntry[]): CirceEntry[] {
  return entries.filter((e) => e.entryMode === "BODY_CHECKIN");
}

export function computeSupportPatterns(
  entries: CirceEntry[],
  periodLabel: string,
): CirceSupportPattern[] {
  const patterns: CirceSupportPattern[] = [];
  const sessions = regulationSessions(entries);
  if (sessions.length === 0) return patterns;

  const toolCounts = new Map<string, number>();
  for (const s of sessions) {
    if (!s.regulationType) continue;
    toolCounts.set(s.regulationType, (toolCounts.get(s.regulationType) ?? 0) + 1);
  }

  for (const [tool, count] of toolCounts) {
    if (count >= 1) {
      patterns.push({
        type: "tool_count",
        title: regulationToolLabel(tool),
        body: `${regulationToolLabel(tool)} was used ${count} time${count === 1 ? "" : "s"} ${periodLabel}.`,
        count,
        disclaimer: "This is only an observation.",
        reviewHref: `/arcane-tools/circe/review?entryMode=REGULATION&filter=week`,
      });
    }
  }

  const checkInMap = new Map(checkIns(entries).map((e) => [e.id, e]));
  const bodyAfter = new Map<string, number>();

  for (const s of sessions) {
    if (!s.sourceEntryId) continue;
    const source = checkInMap.get(s.sourceEntryId);
    if (!source?.bodyArea || source.bodyArea === "Skip") continue;
    bodyAfter.set(source.bodyArea, (bodyAfter.get(source.bodyArea) ?? 0) + 1);
  }

  for (const [area, count] of bodyAfter) {
    if (count >= 2) {
      patterns.push({
        type: "tool_after_body_area",
        title: "Support after body signal",
        body: `Support followed ${area} signals ${count} times ${periodLabel}.`,
        count,
        disclaimer: "This is only an observation.",
        reviewHref: `/arcane-tools/circe/review?bodyArea=${encodeURIComponent(area)}`,
      });
    }
  }

  const strongSupport = sessions.filter((s) => {
    if (!s.sourceEntryId) return false;
    const src = checkInMap.get(s.sourceEntryId);
    return (src?.intensity ?? 0) >= 8;
  });
  if (strongSupport.length >= 1) {
    patterns.push({
      type: "strong_intensity_support",
      title: "Support after strong signal",
      body: `Support saved after strong intensity ${strongSupport.length} time${strongSupport.length === 1 ? "" : "s"}.`,
      count: strongSupport.length,
      disclaimer: "This is only an observation.",
      reviewHref: `/arcane-tools/circe/review?entryMode=REGULATION`,
    });
  }

  const rated = sessions.filter((s) => s.helpfulnessRating && s.helpfulnessRating !== "skipped");
  const aLittle = rated.filter((s) => s.helpfulnessRating === "a_little").length;
  const notSure = rated.filter((s) => s.helpfulnessRating === "not_sure").length;
  const yes = rated.filter((s) => s.helpfulnessRating === "yes").length;

  if (aLittle + notSure >= 2) {
    patterns.push({
      type: "helpfulness",
      title: "Helpfulness responses",
      body: `A little / Not sure responses appeared in this range.`,
      disclaimer: "This is only an observation.",
    });
  } else if (yes >= 2) {
    patterns.push({
      type: "helpfulness",
      title: "Helpfulness responses",
      body: `Recorded as helpful ${yes} times ${periodLabel}.`,
      count: yes,
      disclaimer: "This is only an observation.",
    });
  }

  return patterns.slice(0, 8);
}

export function supportAnalyticsFromEntries(weekEntries: CirceEntry[], todayEntries: CirceEntry[]) {
  const weekSessions = regulationSessions(weekEntries);
  const todaySessions = regulationSessions(todayEntries);

  const toolCounts = new Map<string, number>();
  for (const s of weekSessions) {
    if (!s.regulationType) continue;
    toolCounts.set(s.regulationType, (toolCounts.get(s.regulationType) ?? 0) + 1);
  }
  let mostUsedTool: string | null = null;
  let mostUsedCount = 0;
  for (const [tool, count] of toolCounts) {
    if (count > mostUsedCount) {
      mostUsedCount = count;
      mostUsedTool = tool;
    }
  }

  const lastSession = [...weekSessions].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  )[0];

  return {
    regulationToday: todaySessions.length,
    regulationWeek: weekSessions.length,
    mostUsedTool: mostUsedTool ? regulationToolLabel(mostUsedTool) : null,
    lastSupportTool: lastSession ? regulationToolLabel(lastSession.regulationType) : null,
    linkedSupportToday: todaySessions.filter((s) => s.sourceEntryId).length,
    helpfulnessCounts: {
      yes: weekSessions.filter((s) => s.helpfulnessRating === "yes").length,
      a_little: weekSessions.filter((s) => s.helpfulnessRating === "a_little").length,
      not_sure: weekSessions.filter((s) => s.helpfulnessRating === "not_sure").length,
      not_today: weekSessions.filter((s) => s.helpfulnessRating === "not_today").length,
    },
    recentSupportSessions: weekSessions.slice(0, 8),
  };
}
