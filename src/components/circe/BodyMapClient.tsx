"use client";

import { useState } from "react";
import Link from "next/link";
import type { CirceBodyMapRow } from "@/lib/circe/types";
import type { CirceColorStrandEntry } from "@/lib/circe/color-strands";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const TOP_DEFAULT = 5;

function heatClass(maxIntensity: number) {
  if (maxIntensity >= 8) return styles.heatHigh;
  if (maxIntensity >= 5) return styles.heatMid;
  return styles.barFill;
}

export function BodyMapClient({
  rows,
  maxScore,
  filter,
  recentSignals = [],
  lowStim = false,
}: {
  rows: CirceBodyMapRow[];
  maxScore: number;
  filter: string;
  recentSignals?: CirceColorStrandEntry[];
  lowStim?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? rows : rows.slice(0, TOP_DEFAULT);
  const top = rows[0];

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No body signals recorded in this period. No need to decide what it means.
      </p>
    );
  }

  return (
    <div>
      {top ? (
        <article className={`${styles.panel} ${styles.panelMagenta} mb-4 rounded-sm p-4`}>
          <p className={styles.sectionLabel}>Top body signal</p>
          <p className="text-lg">{top.bodyArea}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {top.count}× · avg {top.avgIntensity.toFixed(1)} · max {top.maxIntensity}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">This is only an observation.</p>
        </article>
      ) : null}

      <ul className="space-y-4">
        {visible.map((row) => (
          <li key={row.bodyArea}>
            <Link
              href={`/arcane-tools/circe/review?bodyArea=${encodeURIComponent(row.bodyArea)}&filter=${filter === "all" ? "month" : filter}`}
              className="block rounded-sm hover:opacity-90"
            >
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">{row.bodyArea}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {row.count}× · avg {row.avgIntensity.toFixed(1)} · max {row.maxIntensity}
                </span>
              </div>
              <div className={styles.barTrack} style={{ height: "0.65rem" }}>
                <div
                  className={cn(heatClass(row.maxIntensity))}
                  style={{ width: `${Math.max(8, (row.score / maxScore) * 100)}%`, height: "100%" }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {row.bodyArea} appeared {row.count} time{row.count === 1 ? "" : "s"}.
                {row.highIntensityCount > 0
                  ? ` ${row.highIntensityCount} strong signal${row.highIntensityCount === 1 ? "" : "s"}.`
                  : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {rows.length > TOP_DEFAULT ? (
        <button
          type="button"
          className={cn("mt-4 text-sm text-primary hover:underline")}
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? "Show top areas only" : `Expand all (${rows.length})`}
        </button>
      ) : null}

      {recentSignals.length > 0 ? (
        <section className={`${styles.panel} mt-6 rounded-sm p-4`}>
          <div className="mb-2 flex items-center justify-between">
            <p className={styles.sectionLabel}>Recent body signals</p>
            <Link href="/arcane-tools/circe/strands" className="text-[10px] text-primary hover:underline">
              Strands
            </Link>
          </div>
          <CirceStrandTimeline entries={recentSignals} lowStim={lowStim} />
        </section>
      ) : null}
    </div>
  );
}
