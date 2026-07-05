"use client";

import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import { toStrandEntry } from "@/lib/circe/color-strands";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import {
  helpfulnessLabel,
  regulationToolLabel,
} from "@/lib/circe/regulation-sessions";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { CirceIntensityBar } from "@/components/circe/CirceIntensityBar";
import { CirceSignalCard } from "@/components/circe/CirceSignalCard";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

function EntryChips({ entry }: { entry: CirceEntry }) {
  const tone = formatEmotionalToneLabel(entry);
  const chips: string[] = [];
  if (entry.bodyArea && entry.bodyArea !== "Skip") chips.push(entry.bodyArea);
  if (entry.bodySensation && entry.bodySensation !== "Skip") chips.push(entry.bodySensation);
  if (entry.emotionL1) chips.push(entry.emotionL1);
  if (tone && !entry.emotionL1) chips.push(tone);
  if (entry.colorFamily) chips.push(entry.colorFamily);
  if (entry.colorBrightnessLabel) chips.push(entry.colorBrightnessLabel);

  if (chips.length === 0) return null;
  return (
    <div className={styles.entryChipRow}>
      {chips.map((c) => (
        <span key={c} className={styles.entryChip}>
          {c}
        </span>
      ))}
    </div>
  );
}

export function MemoryEntryCard({
  entry,
  compact = false,
}: {
  entry: CirceEntry;
  compact?: boolean;
}) {
  const tone = formatEmotionalToneLabel(entry);
  return (
    <Link href={`/arcane-tools/circe/review/${entry.id}`} className={styles.cardLink}>
      <article className={cn(styles.panel, styles.actionCard, "rounded-sm", compact && "p-3")}>
        <time className="font-mono text-[10px] text-muted-foreground">
          {new Date(entry.createdAt).toLocaleString()}
        </time>
        <p className="mt-2 text-sm">
          {entry.entryMode === "REGULATION"
            ? `Support · ${regulationToolLabel(entry.regulationType)}${entry.regulationDurationSec != null ? ` · ${entry.regulationDurationSec}s` : ""}${entry.helpfulnessRating ? ` · ${helpfulnessLabel(entry.helpfulnessRating)}` : ""}`
            : [entry.bodyArea, entry.bodySensation, tone].filter(Boolean).join(" · ") || "Body check-in"}
        </p>
        {entry.entryMode === "REGULATION" && entry.sourceEntryId ? (
          <p className="mt-1 text-xs text-primary">Linked to earlier body signal</p>
        ) : null}
        {entry.intensity != null ? (
          <div className="mt-2 max-w-xs">
            <CirceIntensityBar value={entry.intensity} showLabel />
          </div>
        ) : null}
        <EntryChips entry={entry} />
        {entry.colorHex ? (
          <div className="mt-2 flex items-center gap-2">
            <span
              className={styles.colorOrb}
              style={{ width: "1.25rem", height: "1.25rem", backgroundColor: entry.colorHex }}
              aria-hidden
            />
            {entry.colorFamily || entry.colorBrightnessLabel ? (
              <span className="text-xs text-muted-foreground">
                {[entry.colorSaturationLabel, entry.colorFamily, entry.colorTemperature]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            ) : null}
          </div>
        ) : null}
      </article>
    </Link>
  );
}

export function MemoryTimeline({
  entries,
  lowStim = false,
  layout = "cards",
  display,
}: {
  entries: CirceEntry[];
  lowStim?: boolean;
  layout?: "cards" | "timeline" | "compact" | "signal_cards";
  display?: ResolvedCirceDisplay;
}) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No entries in this view yet. Quiet records are allowed.
      </p>
    );
  }

  const strandEntries = entries.filter((e) => e.colorHex).map(toStrandEntry);

  return (
    <div>
      {strandEntries.length > 0 ? (
        <div className={`${styles.panel} mb-4 rounded-sm p-3`}>
          <div className="mb-2 flex items-center justify-between">
            <p className={styles.sectionLabel}>Color strand</p>
            <Link href="/arcane-tools/circe/strands" className="text-[10px] text-primary hover:underline">
              Open strands
            </Link>
          </div>
          <CirceStrandTimeline entries={strandEntries} lowStim={lowStim} layout="horizontal" />
        </div>
      ) : null}

      {layout === "signal_cards" ? (
        <div className={styles.cardDeckGrid}>
          {entries.map((e) => (
            <CirceSignalCard key={e.id} entry={e} display={display} />
          ))}
        </div>
      ) : layout === "timeline" ? (
        <div className="space-y-4">
          {entries.map((e) => (
            <div key={e.id} className={styles.timelineRail}>
              <span className={styles.timelineDot} aria-hidden />
              <MemoryEntryCard entry={e} />
            </div>
          ))}
        </div>
      ) : (
        <div className={cn("grid gap-3", layout === "compact" && "gap-2")}>
          {entries.map((e) => (
            <MemoryEntryCard key={e.id} entry={e} compact={layout === "compact"} />
          ))}
        </div>
      )}
    </div>
  );
}
