"use client";

import Link from "next/link";
import type { CircePatternObservation } from "@/lib/circe/types";
import styles from "@/components/circe/circe.module.css";

export function PatternObservationCard({ observation }: { observation: CircePatternObservation }) {
  const inner = (
    <article className={`${styles.panel} rounded-sm p-4 ${observation.reviewHref ? "hover:border-primary/40" : ""}`}>
      <p className="text-sm">{observation.label}</p>
      {observation.detail ? (
        <p className="mt-2 text-xs text-muted-foreground">{observation.detail}</p>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">This is only an observation.</p>
      )}
      {observation.reviewHref ? (
        <p className="mt-2 font-mono text-[10px] tracking-wider text-primary uppercase">View in review</p>
      ) : null}
    </article>
  );

  if (observation.reviewHref) {
    return <Link href={observation.reviewHref}>{inner}</Link>;
  }
  return inner;
}

export function BodyMapBars({
  rows,
  maxScore,
}: {
  rows: { bodyArea: string; count: number; maxIntensity: number; score: number }[];
  maxScore: number;
}) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No body signals recorded in this period. No need to decide what it means.
      </p>
    );
  }
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.bodyArea}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{row.bodyArea}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {row.count}× · max {row.maxIntensity}
            </span>
          </div>
          <div className={styles.barTrack}>
            <div className={styles.barFill} style={{ width: `${Math.max(8, (row.score / maxScore) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
