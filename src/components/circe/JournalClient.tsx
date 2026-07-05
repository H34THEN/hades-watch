"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceDisplayMode } from "@/lib/circe/types";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { groupEntriesByLocalDate, filterChronicleSearch, entryModeLabel } from "@/lib/circe/chronicle";
import { CirceDisplayModeSwitcher } from "@/components/circe/CirceDisplayModeSwitcher";
import { MemoryTimeline } from "@/components/circe/MemoryTimeline";
import { CirceSignalCard } from "@/components/circe/CirceSignalCard";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import { helpfulnessLabel, regulationToolLabel } from "@/lib/circe/regulation-sessions";
import { CirceIntensityBar } from "@/components/circe/CirceIntensityBar";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const MODE_FILTERS = [
  { id: "all", label: "All" },
  { id: "BODY_CHECKIN", label: "Check-in" },
  { id: "REGULATION", label: "Regulation" },
  { id: "QUICK_NOTE", label: "Quick Note" },
] as const;

export function JournalClient({
  entries,
  display,
  defaultMode = "journal",
}: {
  entries: CirceEntry[];
  display: ResolvedCirceDisplay;
  defaultMode?: CirceDisplayMode;
}) {
  const [mode, setMode] = useState<CirceDisplayMode>(defaultMode);
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = entries;
    if (modeFilter !== "all") {
      list = list.filter((e) => e.entryMode === modeFilter);
    }
    return filterChronicleSearch(list, search);
  }, [entries, modeFilter, search]);

  const dayGroups = groupEntriesByLocalDate(filtered);

  function toggleNote(id: string) {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/arcane-tools/circe/check-in" className={cn(styles.chip, styles.chipSelected)}>
          Start Check-In
        </Link>
        <Link href="/arcane-tools/circe/journal/new" className={styles.chip}>
          Quick Note
        </Link>
        <Link href="/arcane-tools/circe/regulate" className={styles.chip}>
          Regulate
        </Link>
        <Link href="/arcane-tools/circe/strands" className={styles.chip}>
          Strands
        </Link>
        <Link href="/arcane-tools/circe/calendar" className={styles.chip}>
          Calendar
        </Link>
      </div>

      <input
        type="search"
        placeholder="Search your private chronicle…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
      />

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Entry mode</p>
        <div className={styles.chipGrid}>
          {MODE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={cn(styles.chip, modeFilter === f.id && styles.chipSelected)}
              onClick={() => setModeFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Display</p>
        <CirceDisplayModeSwitcher
          value={mode}
          onChange={setMode}
          modes={["journal", "cards", "compact", "signal_cards", "timeline"]}
        />
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        This is your private record. {filtered.length} entr{filtered.length === 1 ? "y" : "ies"}.
      </p>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Quiet records are allowed. No need to decide what it means yet.
        </p>
      ) : mode === "signal_cards" ? (
        <div className={styles.cardDeckGrid}>
          {filtered.map((e) => (
            <CirceSignalCard key={e.id} entry={e} display={display} />
          ))}
        </div>
      ) : mode === "journal" || mode === "cards" || mode === "compact" || mode === "timeline" ? (
        <div className="space-y-6">
          {dayGroups.map((day) => (
            <section key={day.localDate}>
              <h2 className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
                {day.localDate}
              </h2>
              {mode === "journal" ? (
                <ul className="space-y-3">
                  {day.entries.map((entry) => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      display={display}
                      noteExpanded={expandedNotes.has(entry.id)}
                      onToggleNote={() => toggleNote(entry.id)}
                    />
                  ))}
                </ul>
              ) : (
                <MemoryTimeline
                  entries={day.entries}
                  lowStim={display.lowStim}
                  layout={mode === "timeline" ? "timeline" : mode === "compact" ? "compact" : "cards"}
                  display={display}
                />
              )}
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function JournalEntryCard({
  entry,
  display,
  noteExpanded,
  onToggleNote,
}: {
  entry: CirceEntry;
  display: ResolvedCirceDisplay;
  noteExpanded: boolean;
  onToggleNote: () => void;
}) {
  const tone = formatEmotionalToneLabel(entry);
  return (
    <li className={cn(styles.panel, styles.journalEntry, display.lowStim && styles.signalCardLowStim)}>
      <Link href={`/arcane-tools/circe/review/${entry.id}`} className="block">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <time className="font-mono text-[10px] text-muted-foreground">
            {new Date(entry.createdAt).toLocaleTimeString()}
          </time>
          <span className={styles.entryChip}>{entryModeLabel(entry.entryMode)}</span>
        </div>
        {entry.reflection ? <p className="mt-2 text-sm italic">{entry.reflection}</p> : null}
        {entry.entryMode === "REGULATION" ? (
          <div className="mt-2 text-sm">
            <p>{regulationToolLabel(entry.regulationType)}</p>
            {entry.regulationDurationSec != null ? (
              <p className="text-muted-foreground">{entry.regulationDurationSec}s session</p>
            ) : null}
            {entry.helpfulnessRating ? (
              <p className="text-muted-foreground">Helpfulness · {helpfulnessLabel(entry.helpfulnessRating)}</p>
            ) : null}
            {entry.helpfulnessNote ? (
              <p className="text-xs text-muted-foreground italic">{entry.helpfulnessNote}</p>
            ) : null}
            {entry.sourceEntryId ? (
              <p className="text-xs text-primary">Linked to earlier body signal</p>
            ) : null}
          </div>
        ) : (
          <>
            {entry.bodyArea || entry.bodySensation ? (
              <p className="mt-2 text-sm">
                {[entry.bodyArea, entry.bodySensation].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            {entry.intensity != null ? (
              <div className="mt-2 max-w-xs">
                <CirceIntensityBar value={entry.intensity} showLabel />
              </div>
            ) : null}
            {tone ? <p className="mt-2 text-sm text-primary">{tone}</p> : null}
            {entry.colorHex ? (
              <div className="mt-2 flex items-center gap-2">
                <span className={styles.colorOrb} style={{ width: "1.25rem", height: "1.25rem", background: entry.colorHex }} />
                <span className="text-xs text-muted-foreground">
                  {[entry.colorSaturationLabel, entry.colorFamily].filter(Boolean).join(" · ")}
                </span>
              </div>
            ) : null}
          </>
        )}
      </Link>
      {entry.note ? (
        <div className="mt-2">
          <button type="button" className="text-xs text-primary hover:underline" onClick={onToggleNote}>
            {noteExpanded ? "Hide note" : "Show note"}
          </button>
          {noteExpanded ? <p className="mt-1 text-sm text-muted-foreground">{entry.note}</p> : null}
        </div>
      ) : null}
      <span className="mt-2 inline-block text-[10px] text-muted-foreground">Private</span>
    </li>
  );
}
