"use client";

import styles from "@/components/circe/circe.module.css";

export function CirceMiniGraph({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-0.5 flex justify-between text-xs">
            <span>{item.label}</span>
            <span className="font-mono text-muted-foreground">{item.value}</span>
          </div>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{ width: `${Math.max(8, (item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CirceMetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
      <p className={styles.actionLabel}>{label}</p>
      <p className="mt-1 font-mono text-2xl tracking-wide text-primary">{value}</p>
      {detail ? <p className="mt-2 text-xs text-muted-foreground">{detail}</p> : null}
    </article>
  );
}
