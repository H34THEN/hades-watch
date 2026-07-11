import Link from "next/link";
import { checkInTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/check-in-types";
import type { AsclepianEntrySummary } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";

export function AsclepianHistoryList({ entries }: { entries: AsclepianEntrySummary[] }) {
  if (!entries.length) {
    return (
      <div className={styles.emptyState}>
        <p>No body maps saved yet. The Atlas begins when you mark the first signal.</p>
        <Link href="/arcane-tools/asclepian-atlas/new" className="mt-4 inline-block">
          <CommandButton>New Full Body Check-In</CommandButton>
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((e) => (
        <li key={e.id} className={`${styles.panel} ${styles.panelGreen}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                {e.createdAt.toLocaleString()}
              </p>
              <h3 className="font-mono text-sm tracking-wide uppercase">
                {e.title ?? checkInTypeLabel(e.checkInType)}
              </h3>
              {e.markedForReview ? <span className={styles.reviewBadge}>Review</span> : null}
            </div>
            <Link href={`/arcane-tools/asclepian-atlas/entry/${e.id}`}>
              <CommandButton size="sm">View</CommandButton>
            </Link>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground sm:grid-cols-4">
            <div>
              <dt>Markers</dt>
              <dd className="text-foreground">{e.markerCount}</dd>
            </div>
            <div>
              <dt>Peak intensity</dt>
              <dd className="text-foreground">{e.highestIntensity}</dd>
            </div>
            <div>
              <dt>Avg intensity</dt>
              <dd className="text-foreground">{e.averageIntensity.toFixed(1)}</dd>
            </div>
            <div>
              <dt>Top types</dt>
              <dd className="text-foreground">{e.topMarkerTypes.join(", ") || "—"}</dd>
            </div>
          </dl>
          {e.contextTags.length ? (
            <p className="mt-2 text-xs">Tags: {e.contextTags.join(", ")}</p>
          ) : null}
          {e.notePreview ? <p className="mt-1 text-xs italic">{e.notePreview}…</p> : null}
        </li>
      ))}
    </ul>
  );
}
