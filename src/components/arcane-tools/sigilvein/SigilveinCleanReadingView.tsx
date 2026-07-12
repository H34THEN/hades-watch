"use client";

import { CommandButton } from "@/components/terminal/CommandButton";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { normalizeCastRunes, orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_THEME_BY_SLUG } from "@/lib/arcane-tools/sigilvein/themes";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinCleanViewToggle({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <CommandButton variant="secondary" onClick={onClick} className={className}>
      Clean View
    </CommandButton>
  );
}

export function SigilveinCleanReadingView({
  reading,
  themeSlug,
  journalNotes,
  readingId,
  onExit,
  themeFallbackNote,
}: {
  reading: SigilveinReadingPayload;
  themeSlug: string;
  journalNotes?: string | null;
  readingId?: string;
  onExit: () => void;
  themeFallbackNote?: string | null;
}) {
  const castRunes = normalizeCastRunes(reading.castRunes);
  const theme = SIGILVEIN_THEME_BY_SLUG[themeSlug];
  const themeLabel = theme?.displayName ?? themeSlug;
  const generated = new Date(reading.generatedAt);

  async function handleCopyLink() {
    if (!readingId || typeof window === "undefined") return;
    const url = `${window.location.origin}/arcane-tools/sigilvein/reading/${readingId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={sigilStyles.cleanViewRoot}>
      <div className={cn(sigilStyles.cleanViewControls, "sigilvein-no-print")}>
        <CommandButton variant="secondary" onClick={onExit}>
          Exit Clean View
        </CommandButton>
        <CommandButton variant="secondary" onClick={() => window.print()}>
          Print View
        </CommandButton>
        {readingId ? (
          <CommandButton variant="secondary" onClick={handleCopyLink}>
            Copy Reading Link
          </CommandButton>
        ) : null}
      </div>

      <article id="sigilvein-clean-plate" className={sigilStyles.cleanPlate}>
        <header className={sigilStyles.cleanPlateHeader}>
          <p className={sigilStyles.cleanPlateMark}>SIGILVEIN · Signal Plate</p>
          <h2 className={sigilStyles.cleanPlateTitle}>{reading.spreadTitle}</h2>
          {reading.question ? (
            <p className={sigilStyles.cleanPlateQuestion}>
              <span className="text-muted-foreground">Question / Intention:</span> {reading.question}
            </p>
          ) : null}
          <p className={sigilStyles.cleanPlateMeta}>
            Rune Theme: {themeLabel} · {generated.toLocaleString()}
          </p>
          {themeFallbackNote ? (
            <p className={sigilStyles.cleanPlateFallback}>{themeFallbackNote}</p>
          ) : null}
        </header>

        <div
          className={sigilStyles.cleanRuneGrid}
          data-rune-count={castRunes.length}
          style={{ "--clean-rune-count": castRunes.length } as React.CSSProperties}
        >
          {castRunes.map((cast) => {
            const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
            if (!rune) return null;
            const isShadow = cast.orientation === "shadow";
            const meaning = isShadow ? rune.shadowMeaning : rune.uprightMeaning;

            return (
              <div key={`${cast.positionId}-${cast.runeSlug}`} className={sigilStyles.cleanRuneCard}>
                <p className={sigilStyles.cleanPosition}>{cast.positionLabel}</p>
                <SigilveinRuneIcon
                  runeSlug={rune.slug}
                  glyph={rune.unicodeGlyph}
                  runeName={rune.runeName}
                  variant="cast"
                  orientation={cast.orientation}
                  themeSlug={themeSlug}
                  showLabel
                />
                <p className={sigilStyles.cleanOrientation}>{orientationLabel(cast.orientation)}</p>
                <p className={sigilStyles.cleanMeaning}>{conciseMeaning(meaning)}</p>
              </div>
            );
          })}
        </div>

        {reading.summary ? (
          <p className={sigilStyles.cleanSummary}>{reading.summary}</p>
        ) : null}

        {journalNotes ? (
          <div className={sigilStyles.cleanJournal}>
            <p className={sigilStyles.cleanJournalLabel}>Journal note</p>
            <p className={sigilStyles.cleanJournalText}>{journalNotes}</p>
          </div>
        ) : null}

        <footer className={sigilStyles.cleanFooter}>
          <p>Reflective Tool · Not Prophecy</p>
          <p className="mt-1 italic">{SIGILVEIN_MOTTO}</p>
          <p className="mt-2 text-[10px] opacity-80">
            Use your device screenshot tool to capture this plate. SIGILVEIN does not predict or decide for you.
          </p>
        </footer>
      </article>
    </div>
  );
}

function conciseMeaning(text: string): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= 220) return trimmed;
  return `${trimmed.slice(0, 217)}…`;
}
