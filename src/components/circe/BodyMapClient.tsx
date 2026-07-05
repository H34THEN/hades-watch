"use client";

import { useState } from "react";
import Link from "next/link";
import type { CirceBodyMapRow } from "@/lib/circe/types";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const TOP_DEFAULT = 5;

export function BodyMapClient({
  rows,
  maxScore,
  filter,
}: {
  rows: CirceBodyMapRow[];
  maxScore: number;
  filter: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? rows : rows.slice(0, TOP_DEFAULT);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No body signals recorded in this period. No need to decide what it means.
      </p>
    );
  }

  return (
    <div>
      <ul className="space-y-4">
        {visible.map((row) => (
          <li key={row.bodyArea}>
            <Link
              href={`/arcane-tools/circe/review?bodyArea=${encodeURIComponent(row.bodyArea)}&filter=${filter === "all" ? "month" : filter}`}
              className="block rounded-sm hover:opacity-90"
            >
              <div className="mb-1 flex justify-between text-sm">
                <span>{row.bodyArea}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  score {row.score} · {row.count}× · avg {row.avgIntensity.toFixed(1)}
                </span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ width: `${Math.max(8, (row.score / maxScore) * 100)}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {row.bodyArea} appeared {row.count} time{row.count === 1 ? "" : "s"}.
                {row.maxIntensity >= 8 ? ` Strongest signal: ${row.maxIntensity}.` : ""}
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
    </div>
  );
}
