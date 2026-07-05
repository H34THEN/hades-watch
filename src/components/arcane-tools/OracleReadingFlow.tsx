"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { OracleReadingResult } from "@/components/arcane-tools/OracleReadingResult";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import { OracleSelectedSpreadBanner } from "@/components/arcane-tools/OracleSelectedSpreadBanner";
import { OracleSpreadPicker } from "@/components/arcane-tools/OracleSpreadPicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import { saveOracleReading } from "@/lib/arcane-tools/0rvcl3-actions";
import { ORVCL3_SPREADS, ORVCL3_SPREAD_BY_SLUG } from "@/lib/arcane-tools/0rvcl3-deck";
import {
  buildReadingPayload,
  drawSpread,
  reversalModeLabel,
  shuffleDeck,
} from "@/lib/arcane-tools/0rvcl3-reading";
import { ORVCL3_CARDS } from "@/lib/arcane-tools/0rvcl3-deck.generated";
import { loadOrvcl3Settings } from "@/lib/arcane-tools/0rvcl3-settings";
import type { OracleReadingPayload, OracleReversalMode, OracleRenderMode } from "@/lib/arcane-tools/0rvcl3-types";
import { cn } from "@/lib/utils";

type FlowStep = "spread" | "question" | "options" | "shuffle" | "result";

const REVERSAL_OPTIONS: { id: OracleReversalMode; label: string; hint: string }[] = [
  { id: "off", label: "No Reversals", hint: "All cards upright." },
  { id: "on", label: "Random Reversals", hint: "Each card independently upright or reversed." },
  { id: "optional", label: "Use Default", hint: "Uses your saved default from Settings." },
];

const RENDER_OPTIONS: { id: OracleRenderMode; label: string }[] = [
  { id: "terminal", label: "Terminal" },
  { id: "shrine", label: "Shrine" },
  { id: "dossier", label: "Dossier" },
  { id: "journal", label: "Journal" },
];

const ANIMATION_OPTIONS = [
  { id: "off", label: "Off" },
  { id: "subtle", label: "Subtle" },
  { id: "standard", label: "Standard" },
] as const;

const PENDING_READING_KEY = "0rvcl3-pending-reading-v1";

function stepFromParams(spreadSlug: string | null, stepParam: string | null): FlowStep {
  if (!spreadSlug || !ORVCL3_SPREAD_BY_SLUG[spreadSlug]) return "spread";
  if (stepParam === "options") return "options";
  if (stepParam === "shuffle") return "shuffle";
  if (stepParam === "result") return "result";
  return "question";
}

function readPendingReading(): OracleReadingPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_READING_KEY);
    return raw ? (JSON.parse(raw) as OracleReadingPayload) : null;
  } catch {
    return null;
  }
}

function clearPendingReading() {
  try {
    sessionStorage.removeItem(PENDING_READING_KEY);
  } catch {
    /* ignore */
  }
}

export function OracleReadingFlow({ isAuthenticated }: { isAuthenticated: boolean }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const settings = loadOrvcl3Settings();

  const spreadSlug = searchParams.get("spread");
  const stepParam = searchParams.get("step");
  const step = stepFromParams(spreadSlug, stepParam);
  const spread = spreadSlug ? ORVCL3_SPREAD_BY_SLUG[spreadSlug] : undefined;

  const [question, setQuestion] = useState("");
  const [reversalMode, setReversalMode] = useState<OracleReversalMode>(settings.reversalDefault);
  const [renderMode, setRenderMode] = useState<OracleRenderMode>(settings.renderMode);
  const [cardAnimation, setCardAnimation] = useState(settings.cardAnimation);
  const [privateNote, setPrivateNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [shuffled, setShuffled] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [resultTick, setResultTick] = useState(0);

  const lowStim = cardAnimation === "off";

  const resultReading = useMemo(() => {
    if (step !== "result") return null;
    void resultTick;
    return readPendingReading();
  }, [step, resultTick]);

  useEffect(() => {
    if (spreadSlug && !ORVCL3_SPREAD_BY_SLUG[spreadSlug]) {
      router.replace("/arcane-tools/0rvcl3/read");
    }
  }, [spreadSlug, router]);

  const goTo = useCallback(
    (nextStep: FlowStep, slug?: string) => {
      const slugParam = slug ?? spreadSlug;
      if (nextStep !== "shuffle") {
        setShuffled(false);
        setShuffling(false);
      }
      if (nextStep !== "result") {
        clearPendingReading();
      }

      if (!slugParam || nextStep === "spread") {
        router.push("/arcane-tools/0rvcl3/read");
        return;
      }
      if (nextStep === "question") {
        router.push(`/arcane-tools/0rvcl3/read?spread=${slugParam}`);
        return;
      }
      router.push(`/arcane-tools/0rvcl3/read?spread=${slugParam}&step=${nextStep}`);
    },
    [router, spreadSlug],
  );

  if (spreadSlug && !ORVCL3_SPREAD_BY_SLUG[spreadSlug]) {
    return null;
  }

  function handleShuffleDeck() {
    if (lowStim) {
      shuffleDeck(ORVCL3_CARDS);
      setShuffled(true);
      return;
    }
    setShuffling(true);
    window.setTimeout(() => {
      shuffleDeck(ORVCL3_CARDS);
      setShuffled(true);
      setShuffling(false);
    }, cardAnimation === "standard" ? 900 : 450);
  }

  function handleDraw() {
    if (!spread || !spreadSlug) return;
    const cards = drawSpread(spread, {
      reversalMode,
      reversalDefault: settings.reversalDefault,
    });
    const payload = buildReadingPayload({
      spreadSlug,
      question,
      reversalMode,
      renderMode,
      cards,
    });
    try {
      sessionStorage.setItem(PENDING_READING_KEY, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    setResultTick((n) => n + 1);
    router.push(`/arcane-tools/0rvcl3/read?spread=${spreadSlug}&step=result`);
  }

  async function handleSave() {
    if (!resultReading) return;
    setSaving(true);
    setSaveStatus(null);
    const result = await saveOracleReading(resultReading, privateNote);
    setSaving(false);
    if (!result.ok) {
      setSaveStatus(result.error);
      return;
    }
    clearPendingReading();
    if (result.data?.readingId) {
      router.push(`/arcane-tools/0rvcl3/read/${result.data.readingId}`);
    }
  }

  const reversalHelp =
    "Reversed cards are not bad. They may reflect shadow, blockage, delay, inversion, hidden process, or a signal asking for gentler attention.";

  if (step === "result" && resultReading) {
    return (
      <div className={cn(lowStim && styles.lowStim)}>
        {!isAuthenticated ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Log in to save this reading privately. Nothing is stored until you choose.
          </p>
        ) : (
          <label className="mb-4 block text-sm">
            Private note (optional)
            <textarea
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              rows={3}
              className={cn(styles.textarea, "mt-1 w-full")}
              placeholder="Only you will see this."
            />
          </label>
        )}
        <OracleReadingResult
          reading={resultReading}
          renderMode={renderMode}
          lowStim={lowStim}
          isAuthenticated={isAuthenticated}
          onSave={isAuthenticated ? handleSave : undefined}
          saving={saving}
          saveStatus={saveStatus}
        />
      </div>
    );
  }

  if (step === "spread") {
    return (
      <div className={cn(lowStim && styles.lowStim)}>
        <OracleSafetyNotice compact />
        <header className="mt-6">
          <h2 className={styles.headerTitle}>Choose Your Spread</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Select the shape of the question. The cards do not decide for you.
          </p>
        </header>
        <section className="mt-6">
          <OracleSpreadPicker spreads={ORVCL3_SPREADS} linkMode />
        </section>
      </div>
    );
  }

  if (!spread) return null;

  return (
    <div className={cn(lowStim && styles.lowStim, "space-y-6 pb-8")}>
      <OracleSelectedSpreadBanner spread={spread} />

      {step === "question" ? (
        <section className={`${styles.panel} rounded-sm`}>
          <h2 className={styles.sectionLabel}>Question / Thought</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Optional. Name the signal, thought, or threshold you want to reflect on.
          </p>
          <label className="mt-4 block text-sm">
            Question, thought, or signal
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What signal are you asking 0RVCL3 to return?"
              className={cn(styles.input, "mt-2 w-full")}
            />
          </label>
          <p className="mt-2 text-xs text-muted-foreground">
            A blank question is allowed. 0RVCL3 can read the static without forcing language.
          </p>
          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("options")}>Continue</CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("options")}>
              Skip
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "options" ? (
        <section className={`${styles.panel} rounded-sm space-y-6`}>
          <div>
            <h2 className={styles.sectionLabel}>Reading Options</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Reversal mode: {reversalModeLabel(reversalMode)}
            </p>
          </div>

          <div>
            <p className={styles.sectionLabel}>Reversal mode</p>
            <div className={styles.chipGrid}>
              {REVERSAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, reversalMode === opt.id && styles.chipSelected)}
                  onClick={() => setReversalMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {REVERSAL_OPTIONS.find((o) => o.id === reversalMode)?.hint}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{reversalHelp}</p>
          </div>

          <div>
            <p className={styles.sectionLabel}>Render mode</p>
            <div className={styles.chipGrid}>
              {RENDER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, renderMode === opt.id && styles.chipSelected)}
                  onClick={() => setRenderMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={styles.sectionLabel}>Card reveal animation</p>
            <div className={styles.chipGrid}>
              {ANIMATION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, cardAnimation === opt.id && styles.chipSelected)}
                  onClick={() => setCardAnimation(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("shuffle")}>Shuffle the Deck</CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("question")}>
              Back
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "shuffle" ? (
        <section className={`${styles.panel} rounded-sm`}>
          <h2 className={styles.sectionLabel}>Shuffle Returning Signal</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {spread.cardCount} cards · {spread.title}
          </p>

          <div className="mt-6 min-h-[6rem] flex items-center justify-center border border-dashed border-border p-6 text-center">
            {shuffling ? (
              <p className="font-mono text-sm animate-pulse">Shuffling deck…</p>
            ) : shuffled ? (
              <p className="font-mono text-sm text-primary">Deck shuffled.</p>
            ) : (
              <p className="text-sm text-muted-foreground">Ready to shuffle the 78-card deck.</p>
            )}
          </div>

          <div className={styles.stepNav}>
            {!shuffled ? (
              <CommandButton onClick={handleShuffleDeck} disabled={shuffling}>
                {shuffling ? "Shuffling…" : "Shuffle Deck"}
              </CommandButton>
            ) : (
              <CommandButton onClick={handleDraw}>Draw Cards</CommandButton>
            )}
            <CommandButton variant="secondary" onClick={() => goTo("options")}>
              Back
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "result" && !resultReading ? (
        <section className={`${styles.panel} rounded-sm`}>
          <p className="text-sm text-muted-foreground">No reading in session. Draw cards to continue.</p>
          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("shuffle")}>Return to Shuffle</CommandButton>
            <Link href="/arcane-tools/0rvcl3/read">
              <CommandButton variant="secondary">New Reading</CommandButton>
            </Link>
          </div>
        </section>
      ) : null}

      <OracleSafetyNotice compact />
    </div>
  );
}
