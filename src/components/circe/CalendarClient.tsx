"use client";

import { useState } from "react";
import Link from "next/link";
import type { CirceCalendarDay } from "@/lib/circe/calendar";
import { summarizeCalendarDay, monthParam, shiftMonth } from "@/lib/circe/calendar";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import { toStrandEntry } from "@/lib/circe/color-strands";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarClient({
  year,
  month,
  days,
  display,
}: {
  year: number;
  month: number;
  days: CirceCalendarDay[];
  display: ResolvedCirceDisplay;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedDay = days.find((d) => d.localDate === selected);
  const summary = selectedDay ? summarizeCalendarDay(selectedDay.entries) : null;

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href={`/arcane-tools/circe/calendar?month=${monthParam(prev.year, prev.month)}`}
          className={styles.chip}
        >
          ← Prev
        </Link>
        <h2 className="font-mono text-sm tracking-widest uppercase">
          {new Date(year, month).toLocaleString(undefined, { month: "long", year: "numeric" })}
        </h2>
        <Link
          href={`/arcane-tools/circe/calendar?month=${monthParam(next.year, next.month)}`}
          className={styles.chip}
        >
          Next →
        </Link>
      </div>

      <div className={styles.calendarWeekdays}>
        {WEEKDAYS.map((d) => (
          <span key={d} className="text-center text-[10px] text-muted-foreground">
            {d}
          </span>
        ))}
      </div>

      <div className={styles.calendarGrid}>
        {days.map((day, i) =>
          !day.inMonth ? (
            <div key={`pad-${i}`} className={styles.calendarCellEmpty} />
          ) : (
            <button
              key={day.localDate}
              type="button"
              className={cn(
                styles.calendarCell,
                day.isToday && styles.calendarCellToday,
                selected === day.localDate && styles.chipSelected,
              )}
              onClick={() => setSelected(day.localDate)}
              aria-label={`${day.localDate}, ${day.entries.length} entries`}
            >
              <span className="font-mono text-xs">{day.dayOfMonth}</span>
              <div className={styles.calendarDots}>
                {day.entries.length === 0 ? (
                  <span className="text-[9px] text-muted-foreground">·</span>
                ) : (
                  day.entries.slice(0, 5).map((e) => (
                    <span
                      key={e.id}
                      className={cn(
                        styles.calendarDot,
                        e.entryMode === "REGULATION" && styles.calendarDotReg,
                        display.lowStim && styles.calendarDotLowStim,
                      )}
                      style={{
                        backgroundColor: e.colorHex ?? "#718096",
                        width: e.intensity && e.intensity >= 8 ? "0.55rem" : "0.4rem",
                        height: e.intensity && e.intensity >= 8 ? "0.55rem" : "0.4rem",
                      }}
                    />
                  ))
                )}
              </div>
            </button>
          ),
        )}
      </div>

      {selected && summary ? (
        <section className={`${styles.panel} mt-6 rounded-sm p-4`}>
          <h3 className={styles.sectionLabel}>{selected}</h3>
          {summary.entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No signal saved here. Quiet days are allowed.
            </p>
          ) : (
            <>
              <p className="text-sm">
                {summary.entries.length} entr{summary.entries.length === 1 ? "y" : "ies"}
                {summary.topBodyArea ? ` · ${summary.topBodyArea} noted` : ""}
                {summary.strongestIntensity ? ` · strongest ${summary.strongestIntensity}` : ""}
                {summary.regulationCount > 0 ? ` · ${summary.regulationCount} regulation` : ""}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">This is only an observation.</p>
              <div className="mt-3">
                <CirceStrandTimeline
                  entries={summary.entries.filter((e) => e.colorHex).map(toStrandEntry)}
                  lowStim={display.lowStim}
                />
              </div>
              <Link
                href={`/arcane-tools/circe/review?localDate=${selected}&filter=all`}
                className="mt-3 inline-block text-sm text-primary hover:underline"
              >
                Open filtered review
              </Link>
            </>
          )}
        </section>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        <Link href="/arcane-tools/circe/strands" className="text-primary hover:underline">
          Color strands
        </Link>
        {" · "}
        <Link href="/arcane-tools/circe/journal" className="text-primary hover:underline">
          Journal
        </Link>
      </p>
    </div>
  );
}
