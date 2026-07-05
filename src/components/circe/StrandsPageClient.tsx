"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { CirceColorStrandEntry, CirceStrandSummary } from "@/lib/circe/color-strands";
import { groupEntriesByDay, last7DayKeys } from "@/lib/circe/color-strands";
import type { CirceReviewFilter } from "@/lib/circe/types";
import { CirceStrandSummaryPanel } from "@/components/circe/CirceStrandSummaryPanel";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";
import Link from "next/link";

const RANGES: { id: CirceReviewFilter; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All" },
];

export function StrandsPageClient({
  entries,
  summary,
  range,
  lowStim = false,
}: {
  entries: CirceColorStrandEntry[];
  summary: CirceStrandSummary;
  range: CirceReviewFilter;
  lowStim?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setRange(id: CirceReviewFilter) {
    const p = new URLSearchParams(searchParams.toString());
    p.set("range", id);
    router.push(`/arcane-tools/circe/strands?${p.toString()}`);
  }

  const dayGroups = groupEntriesByDay(entries);
  const weekKeys = last7DayKeys();

  return (
    <div>
      <div className={`${styles.chipGrid} mb-6`}>
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            className={cn(styles.chip, range === r.id && styles.chipSelected)}
            onClick={() => setRange(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        {summary.totalEntries} entr{summary.totalEntries === 1 ? "y" : "ies"} · {summary.entriesWithColor} with
        color · This is only an observation.
      </p>

      {range === "today" || range === "yesterday" ? (
        <section className={`${styles.panel} rounded-sm p-4`}>
          <p className={styles.sectionLabel}>Chronological strand</p>
          <CirceStrandTimeline entries={entries} lowStim={lowStim} layout="horizontal" />
        </section>
      ) : null}

      {range === "week" ? (
        <section className="space-y-3">
          <p className={styles.sectionLabel}>Week by day</p>
          {weekKeys.map((key) => {
            const day = dayGroups.find((g) => g.localDate === key);
            return (
              <div key={key} className={`${styles.panel} rounded-sm p-3`}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">{key}</span>
                  <Link
                    href={`/arcane-tools/circe/review?filter=today`}
                    className="text-[10px] text-primary hover:underline"
                  >
                    Review
                  </Link>
                </div>
                {day && day.entries.length > 0 ? (
                  <CirceStrandTimeline entries={day.entries} lowStim={lowStim} />
                ) : (
                  <p className="text-xs text-muted-foreground">Quiet day.</p>
                )}
              </div>
            );
          })}
        </section>
      ) : null}

      {(range === "month" || range === "all") && dayGroups.length > 0 ? (
        <section className="space-y-3">
          <p className={styles.sectionLabel}>{range === "month" ? "Month" : "Timeline"} by day</p>
          {dayGroups.slice(0, range === "all" ? 60 : 31).map((day) => (
            <div key={day.localDate} className={`${styles.panel} rounded-sm p-3`}>
              <p className="mb-2 font-mono text-xs text-muted-foreground">{day.localDate}</p>
              <CirceStrandTimeline entries={day.entries} lowStim={lowStim} />
            </div>
          ))}
        </section>
      ) : null}

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No entries in this range. Quiet records are allowed.
        </p>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        <Link href="/arcane-tools/circe/blanket" className="text-primary hover:underline">
          Mood blanket
        </Link>
        {" · "}
        <Link href="/arcane-tools/circe/calendar" className="text-primary hover:underline">
          Calendar
        </Link>
      </p>

      <CirceStrandSummaryPanel summary={summary} />
    </div>
  );
}
