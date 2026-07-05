"use client";

import styles from "@/components/circe/circe.module.css";

export function CirceIntensityBar({
  value,
  max = 10,
  showLabel = false,
}: {
  value: number;
  max?: number;
  showLabel?: boolean;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div>
      <div className={styles.barTrack} style={{ height: "0.5rem" }}>
        <div className={styles.barFill} style={{ width: `${pct}%` }} />
      </div>
      {showLabel ? (
        <p className="mt-1 font-mono text-xs text-muted-foreground">{value} / {max}</p>
      ) : null}
    </div>
  );
}
