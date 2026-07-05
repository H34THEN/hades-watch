import type { CirceReviewFilter } from "@/lib/circe/types";

function startOfLocalDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDateRangeForReviewFilter(filter: CirceReviewFilter): { gte?: Date; lt?: Date } | null {
  const now = new Date();
  const todayStart = startOfLocalDay(now);

  switch (filter) {
    case "today":
      return { gte: todayStart };
    case "yesterday": {
      const yStart = new Date(todayStart);
      yStart.setDate(yStart.getDate() - 1);
      return { gte: yStart, lt: todayStart };
    }
    case "week": {
      const weekStart = new Date(todayStart);
      weekStart.setDate(weekStart.getDate() - 7);
      return { gte: weekStart };
    }
    case "month": {
      const monthStart = new Date(todayStart);
      monthStart.setDate(monthStart.getDate() - 30);
      return { gte: monthStart };
    }
    case "all":
      return null;
    default:
      return null;
  }
}
