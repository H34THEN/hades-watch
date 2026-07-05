"use client";

import type { CirceStrandSummary } from "@/lib/circe/color-strands";
import { CirceMiniGraph } from "@/components/circe/CirceMiniGraph";
import styles from "@/components/circe/circe.module.css";

export function CirceStrandSummaryPanel({ summary }: { summary: CirceStrandSummary }) {
  return (
    <div className={`${styles.grid} mt-6`}>
      <article className={`${styles.panel} rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Color families</p>
        {summary.colorFamilyCounts.length > 0 ? (
          <CirceMiniGraph
            items={summary.colorFamilyCounts.slice(0, 6).map((c) => ({
              label: c.family,
              value: c.count,
            }))}
          />
        ) : (
          <p className="text-sm text-muted-foreground">No color data yet.</p>
        )}
      </article>

      <article className={`${styles.panel} rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Temperature balance</p>
        {summary.temperatureCounts.length > 0 ? (
          <CirceMiniGraph
            items={summary.temperatureCounts.map((c) => ({
              label: c.temperature,
              value: c.count,
            }))}
          />
        ) : (
          <p className="text-sm text-muted-foreground">—</p>
        )}
      </article>

      <article className={`${styles.panel} rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Brightness / saturation</p>
        <CirceMiniGraph
          items={[
            ...summary.brightnessCounts.map((c) => ({ label: `bright: ${c.label}`, value: c.count })),
            ...summary.saturationCounts.map((c) => ({ label: `sat: ${c.label}`, value: c.count })),
          ].slice(0, 6)}
        />
      </article>

      <article className={`${styles.panel} rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Observations</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {summary.observations.length > 0 ? (
            summary.observations.map((o) => <li key={o}>{o}</li>)
          ) : (
            <li>Quiet range. This is only an observation.</li>
          )}
        </ul>
        <p className="mt-3 text-xs">This is only an observation.</p>
      </article>
    </div>
  );
}
