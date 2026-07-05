"use client";

import Link from "next/link";
import type { CirceCodexEntry } from "@/lib/circe/codex";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { hudOutlineClass } from "@/lib/circe/display-settings";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CirceCodexCard({
  entry,
  display,
}: {
  entry: CirceCodexEntry;
  display?: ResolvedCirceDisplay;
}) {
  const accent = entry.recentColorHexes[0] ?? "#553C9A";
  const outline = display ? styles[hudOutlineClass(display.hudOutline)] : styles.hudOutlineOracle;

  return (
    <Link href={`/arcane-tools/circe/codex/${entry.id}`} className={styles.cardLink}>
      <article
        className={cn(
          styles.codexCard,
          outline,
          display?.lowStim && styles.signalCardLowStim,
          display?.effectiveGlow && styles.signalCardGlow,
        )}
        style={{ borderColor: `${accent}66` }}
      >
        <header className="flex items-start justify-between gap-2">
          <div>
            <p className={styles.sectionLabel}>Tone Family</p>
            <h3 className="font-mono text-sm tracking-wide">{entry.l1}</h3>
          </div>
          <span className={styles.codexGlyph} aria-hidden>
            ◈
          </span>
        </header>
        <p className="mt-2 text-sm">{entry.l3}</p>
        <p className="mt-1 text-xs text-muted-foreground">{entry.l2}</p>
        {entry.l3Description ? (
          <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{entry.l3Description}</p>
        ) : null}
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div>
            <dt className="text-muted-foreground">Recent Appearances</dt>
            <dd className="font-mono">{entry.usageCount}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Signal Strength</dt>
            <dd>
              {entry.intensityMin != null && entry.intensityMax != null
                ? `${entry.intensityMin}–${entry.intensityMax}`
                : "—"}
            </dd>
          </div>
        </dl>
        {entry.recentColorHexes.length > 0 ? (
          <div className="mt-2 flex gap-1">
            {entry.recentColorHexes.slice(0, 4).map((hex) => (
              <span
                key={hex}
                className="inline-block h-3 w-3 rounded-full border border-border"
                style={{ background: hex }}
                aria-hidden
              />
            ))}
            <span className="text-[10px] text-muted-foreground">Color echoes</span>
          </div>
        ) : null}
        <p className="mt-2 text-[10px] text-muted-foreground">Only you decide what it means.</p>
      </article>
    </Link>
  );
}
