"use client";

import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import styles from "@/components/circe/circe.module.css";

export function MemoryEntryCard({ entry }: { entry: CirceEntry }) {
  const tone = formatEmotionalToneLabel(entry);
  return (
    <Link href={`/arcane-tools/circe/review/${entry.id}`} className={styles.cardLink}>
      <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
        <time className="font-mono text-[10px] text-muted-foreground">
          {new Date(entry.createdAt).toLocaleString()}
        </time>
        <p className="mt-2 text-sm">
          {entry.entryMode === "REGULATION"
            ? `Regulation · ${entry.regulationType ?? "session"}`
            : [entry.bodyArea, entry.bodySensation, tone].filter(Boolean).join(" · ") || "Body check-in"}
        </p>
        {entry.intensity != null ? (
          <p className="mt-1 text-xs text-muted-foreground">Intensity {entry.intensity}</p>
        ) : null}
        {entry.colorHex ? (
          <span
            className="mt-2 inline-block h-4 w-4 rounded-full border border-border"
            style={{ backgroundColor: entry.colorHex }}
            aria-hidden
          />
        ) : null}
      </article>
    </Link>
  );
}

export function MemoryTimeline({ entries }: { entries: CirceEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No entries in this view yet. Quiet records are allowed.
      </p>
    );
  }
  return (
    <div className="grid gap-3">
      {entries.map((e) => (
        <MemoryEntryCard key={e.id} entry={e} />
      ))}
    </div>
  );
}
