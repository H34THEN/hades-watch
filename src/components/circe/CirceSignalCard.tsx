"use client";

import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import { entryModeLabel } from "@/lib/circe/chronicle";
import {
  formatRegulationSummary,
  helpfulnessLabel,
  regulationToolLabel,
} from "@/lib/circe/regulation-sessions";
import { CirceIntensityBar } from "@/components/circe/CirceIntensityBar";
import type { CirceEntryCardStyle, ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { hudOutlineClass } from "@/lib/circe/display-settings";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CirceSignalCard({
  entry,
  display,
  size = "standard",
  cardStyle,
}: {
  entry: CirceEntry;
  display?: ResolvedCirceDisplay;
  size?: "compact" | "standard" | "large";
  cardStyle?: CirceEntryCardStyle;
}) {
  const tone = formatEmotionalToneLabel(entry);
  const style = cardStyle ?? display?.cardStyle ?? "signal_card";
  const outline = display ? styles[hudOutlineClass(display.hudOutline)] : styles.hudOutlineOracle;
  const isSupport = entry.entryMode === "REGULATION";
  const hex = isSupport ? "#4A5568" : (entry.colorHex ?? "#2D3748");
  const glow = display?.effectiveGlow;

  const inner = (
    <article
      className={cn(
        styles.signalCard,
        outline,
        style === "minimal" && styles.signalCardMinimal,
        style === "journal_page" && styles.signalCardJournal,
        style === "codex_card" && styles.signalCardCodex,
        size === "compact" && styles.signalCardCompact,
        size === "large" && styles.signalCardLarge,
        glow && styles.signalCardGlow,
        display?.lowStim && styles.signalCardLowStim,
      )}
      style={{ borderColor: `${hex}55`, boxShadow: glow ? `0 0 20px ${hex}33` : undefined }}
    >
      <div className={styles.signalCardHeader}>
        <span
          className={styles.signalCardSwatch}
          style={{ background: hex }}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <p className={styles.sectionLabel}>{isSupport ? "Support Card" : "Signal Card"}</p>
          <time className="font-mono text-[10px] text-muted-foreground">
            {new Date(entry.createdAt).toLocaleString()}
          </time>
        </div>
        <span className={styles.entryChip}>{entryModeLabel(entry.entryMode)}</span>
      </div>

      {isSupport ? (
        <div className="mt-2 space-y-1 text-sm">
          <p>Support Tool · {regulationToolLabel(entry.regulationType)}</p>
          {entry.regulationDurationSec != null ? (
            <p className="text-muted-foreground">Session Length · {entry.regulationDurationSec}s</p>
          ) : null}
          {entry.regulationSteps != null ? (
            <p className="text-muted-foreground">Steps Completed · {entry.regulationSteps}</p>
          ) : null}
          {entry.helpfulnessRating ? (
            <p className="text-muted-foreground">Helpfulness · {helpfulnessLabel(entry.helpfulnessRating)}</p>
          ) : null}
          {entry.sourceEntryId ? (
            <p className="text-primary">Linked Signal · earlier body check-in</p>
          ) : null}
          <p className="text-xs text-muted-foreground">{formatRegulationSummary(entry)}</p>
        </div>
      ) : (
        <>
          {(entry.bodyArea || entry.bodySensation) && (
            <div className="mt-2 text-sm">
              {[entry.bodyArea, entry.bodySensation].filter(Boolean).join(" · ")}
            </div>
          )}
          {entry.intensity != null ? (
            <div className="mt-2 max-w-xs">
              <CirceIntensityBar value={entry.intensity} showLabel />
            </div>
          ) : null}
          {tone ? <p className="mt-2 text-sm text-primary">{tone}</p> : null}
          {entry.emotionL1 ? (
            <p className="mt-1 text-xs text-muted-foreground">Family: {entry.emotionL1}</p>
          ) : null}
        </>
      )}

      {entry.reflection ? (
        <p className="mt-3 line-clamp-2 text-sm italic text-muted-foreground">{entry.reflection}</p>
      ) : null}
      {entry.note ? (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{entry.note}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1">
        {entry.colorFamily ? <span className={styles.entryChip}>{entry.colorFamily}</span> : null}
        {entry.colorSaturationLabel ? (
          <span className={styles.entryChip}>{entry.colorSaturationLabel}</span>
        ) : null}
        <span className={styles.entryChip}>Private</span>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">This is only an observation.</p>
    </article>
  );

  return (
    <Link href={`/arcane-tools/circe/review/${entry.id}`} className={styles.cardLink}>
      {inner}
    </Link>
  );
}
