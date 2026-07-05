"use client";

import { useState } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { OracleCardFace } from "@/components/arcane-tools/OracleCardFace";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import styles from "@/components/arcane-tools/oracle.module.css";
import { ORVCL3_CARD_BY_SLUG } from "@/lib/arcane-tools/0rvcl3-deck";
import { getCardMeaning, countOrientations, normalizeReadingCards, reversalModeLabel } from "@/lib/arcane-tools/0rvcl3-reading";
import type { OracleReadingPayload, OracleRenderMode } from "@/lib/arcane-tools/0rvcl3-types";
import { ORVCL3_DISCLAIMER } from "@/lib/arcane-tools/0rvcl3-types";
import { cn } from "@/lib/utils";

export function OracleReadingResult({
  reading,
  notes,
  renderMode = "terminal",
  lowStim = false,
  isAuthenticated = false,
  onSave,
  saving = false,
  saveStatus,
}: {
  reading: OracleReadingPayload;
  notes?: string | null;
  renderMode?: OracleRenderMode;
  lowStim?: boolean;
  isAuthenticated?: boolean;
  onSave?: () => void;
  saving?: boolean;
  saveStatus?: string | null;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggle(slug: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const cards = normalizeReadingCards(reading.cards);
  const orientations = countOrientations(cards);

  return (
    <div className={cn(lowStim && styles.lowStim)}>
      <div className={cn(styles.panel, styles.panelAccent, "rounded-sm mb-6")}>
        <p className={styles.sectionLabel}>0RVCL3 Signal Returned</p>
        <h2 className="mt-2 font-mono text-lg tracking-widest uppercase">{reading.spreadTitle}</h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {new Date(reading.generatedAt).toLocaleString()} · {reversalModeLabel(reading.reversalMode)} ·{" "}
          {orientations.reversed} reversed / {orientations.upright} upright
        </p>
        {reading.question ? (
          <p className="mt-3 text-sm">
            <span className="text-muted-foreground">Question / Signal:</span> {reading.question}
          </p>
        ) : null}
      </div>

      <div className="space-y-4">
        {cards.map((drawn) => {
          const card = ORVCL3_CARD_BY_SLUG[drawn.cardSlug];
          if (!card) return null;
          const isReversed = drawn.orientation === "reversed" || drawn.reversed;
          const meaning = getCardMeaning(card, isReversed);
          const isOpen = expanded.has(drawn.cardSlug + drawn.positionId);

          return (
            <article key={`${drawn.positionId}-${drawn.cardSlug}`} className={styles.readingCard}>
              <p className={styles.readingPosition}>{drawn.positionTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">{drawn.positionDescription}</p>
              <div className="mt-4 grid gap-4 md:grid-cols-[min(220px,100%)_1fr]">
                <OracleCardFace card={card} reversed={isReversed} lowStim={lowStim} />
                <div>
                  <h3 className="text-base font-semibold">
                    {card.standardName} — {card.oracleTitle}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 inline-block font-mono text-xs tracking-widest uppercase px-2 py-1 border",
                      isReversed ? "border-primary/60 text-primary" : "border-border text-muted-foreground",
                    )}
                  >
                    {isReversed ? "Reversed" : "Upright"}
                  </p>
                  <div className={styles.keywordRow}>
                    {card.keywords.map((k) => (
                      <span key={k} className={styles.keyword}>
                        {k}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-sm">
                    <span className={styles.sectionLabel}>Hades Watch Signal</span>
                    <br />
                    {card.signal}
                  </p>
                  <div className="mt-3 text-sm">{renderMeaning(meaning, renderMode)}</div>
                  <p className="mt-3 text-sm italic text-muted-foreground">
                    Reflection: {card.reflectionPrompt}
                  </p>
                  <button
                    type="button"
                    className="mt-2 text-xs text-primary hover:underline"
                    onClick={() => toggle(drawn.cardSlug + drawn.positionId)}
                  >
                    {isOpen ? "Hide full card" : "Expand full card"}
                  </button>
                  {isOpen ? (
                    <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
                      <p>
                        <strong>Upright:</strong> {card.uprightMeaning}
                      </p>
                      <p>
                        <strong>Reversed:</strong> {card.reversedMeaning}
                      </p>
                      {card.renderNote ? (
                        <p className="text-xs text-muted-foreground">Render note: {card.renderNote}</p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {notes ? (
        <div className={cn(styles.panel, "mt-4 rounded-sm")}>
          <p className={styles.sectionLabel}>Private note</p>
          <p className="mt-2 text-sm">{notes}</p>
        </div>
      ) : null}

      <OracleSafetyNotice compact />

      <p className="mt-4 text-xs text-muted-foreground">{ORVCL3_DISCLAIMER}</p>

      <div className={styles.stepNav}>
        {onSave && isAuthenticated ? (
          <CommandButton onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : "Save Reading"}
          </CommandButton>
        ) : onSave ? (
          <Link href="/login">
            <CommandButton variant="secondary">Log in to save this reading</CommandButton>
          </Link>
        ) : null}
        <Link href="/arcane-tools/0rvcl3/read">
          <CommandButton variant="secondary">New Reading</CommandButton>
        </Link>
        <Link href="/arcane-tools/0rvcl3/deck">
          <CommandButton variant="secondary">Browse Deck</CommandButton>
        </Link>
        <Link href="/arcane-tools/0rvcl3">
          <CommandButton>Home</CommandButton>
        </Link>
      </div>
      {saveStatus ? <p className="mt-2 text-sm text-primary">{saveStatus}</p> : null}
    </div>
  );
}

function renderMeaning(text: string, mode: OracleRenderMode) {
  if (mode === "terminal") {
    return (
      <p>
        <span className={styles.sectionLabel}>Meaning</span>
        <br />
        <span className="font-mono text-sm leading-relaxed">{text}</span>
      </p>
    );
  }
  if (mode === "shrine") {
    return <p className="leading-relaxed text-primary/90">{text}</p>;
  }
  if (mode === "dossier") {
    return (
      <p className="border-l-2 border-primary/40 pl-3 text-sm">{text}</p>
    );
  }
  return (
    <div>
      <p>{text}</p>
      <p className="mt-2 text-xs text-muted-foreground">Journal what resonates. Leave the rest.</p>
    </div>
  );
}
