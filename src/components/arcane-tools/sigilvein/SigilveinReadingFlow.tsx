"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SigilveinCastingSurface } from "@/components/arcane-tools/sigilvein/SigilveinCastingSurface";
import { SigilveinManualCastPicker, type ManualPick } from "@/components/arcane-tools/sigilvein/SigilveinManualCastPicker";
import { SigilveinPouchDraw } from "@/components/arcane-tools/sigilvein/SigilveinPouchDraw";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { SigilveinScatterCast } from "@/components/arcane-tools/sigilvein/SigilveinScatterCast";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import { SigilveinSelectedSpreadBanner } from "@/components/arcane-tools/sigilvein/SigilveinSelectedSpreadBanner";
import { SigilveinSpreadPicker } from "@/components/arcane-tools/sigilvein/SigilveinSpreadPicker";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import { saveSigilveinReading } from "@/lib/actions/sigilvein";
import { shadowModeLabel } from "@/lib/arcane-tools/sigilvein/casting";
import {
  buildSigilveinReadingPayload,
  dailyCastStorageKey,
  getDailyUserKey,
  localDateKey,
  performCast,
} from "@/lib/arcane-tools/sigilvein/reading";
import { loadSigilveinSettings, castModeLabel, displayModeLabel } from "@/lib/arcane-tools/sigilvein/settings";
import { SIGILVEIN_SPREADS, SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import type {
  SigilveinCastMode,
  SigilveinDisplayMode,
  SigilveinReadingPayload,
  SigilveinShadowMode,
} from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

type FlowStep = "spread" | "question" | "options" | "shuffle" | "cast-visual" | "result";

const CAST_OPTIONS: { id: SigilveinCastMode; label: string; hint: string }[] = [
  { id: "random", label: "Random Cast", hint: "Draw from the SIGILVEIN pouch without duplicates." },
  { id: "manual", label: "Manual Cast", hint: "Choose each glyph and orientation for physical casts." },
  { id: "daily_seeded", label: "Daily Seeded Cast", hint: "Same spread + date yields the same cast (design feature, not fate)." },
];

const SHADOW_OPTIONS: { id: SigilveinShadowMode; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "gentle", label: "Gentle" },
  { id: "standard", label: "Standard" },
  { id: "deep-shadow", label: "Deep Shadow" },
];

const DISPLAY_OPTIONS: { id: SigilveinDisplayMode; label: string }[] = [
  { id: "terminal", label: "Terminal" },
  { id: "shrine", label: "Shrine" },
  { id: "dossier", label: "Dossier" },
  { id: "plain", label: "Plain Language" },
];

const ANIMATION_OPTIONS = [
  { id: "off", label: "Off" },
  { id: "subtle", label: "Subtle" },
  { id: "standard", label: "Standard" },
] as const;

const PENDING_READING_KEY = "sigilvein-pending-reading-v1";

function stepFromParams(spreadSlug: string | null, stepParam: string | null): FlowStep {
  if (!spreadSlug || !SIGILVEIN_SPREAD_BY_SLUG[spreadSlug]) return "spread";
  if (stepParam === "options") return "options";
  if (stepParam === "shuffle") return "shuffle";
  if (stepParam === "cast-visual") return "cast-visual";
  if (stepParam === "result") return "result";
  return "question";
}

function readPendingReading(): SigilveinReadingPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_READING_KEY);
    return raw ? (JSON.parse(raw) as SigilveinReadingPayload) : null;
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

export function SigilveinReadingFlow({
  isAuthenticated,
  userId,
}: {
  isAuthenticated: boolean;
  userId?: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const settings = loadSigilveinSettings();
  const { themeSlug } = useSigilveinTheme();

  const spreadSlug = searchParams.get("spread");
  const stepParam = searchParams.get("step");
  const step = stepFromParams(spreadSlug, stepParam);
  const spread = spreadSlug ? SIGILVEIN_SPREAD_BY_SLUG[spreadSlug] : undefined;

  const [question, setQuestion] = useState("");
  const [castMode, setCastMode] = useState<SigilveinCastMode>(settings.defaultCastMode);
  const [shadowMode, setShadowMode] = useState<SigilveinShadowMode>(settings.defaultShadowMode);
  const [displayMode, setDisplayMode] = useState<SigilveinDisplayMode>(settings.defaultDisplayMode);
  const [cardAnimation, setCardAnimation] = useState(settings.cardAnimation);
  const [journalNotes, setJournalNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [pouchActive, setPouchActive] = useState(false);
  const [castReady, setCastReady] = useState(false);
  const [manualPicks, setManualPicks] = useState<ManualPick[]>([]);
  const [dailyLocked, setDailyLocked] = useState(false);
  const [castVisualReady, setCastVisualReady] = useState(false);
  const [resultTick, setResultTick] = useState(0);

  const lowStim = cardAnimation === "off" || settings.plainLanguageMode;
  const showScatterVisual = settings.scatterAnimation && !lowStim;

  const resultReading = useMemo(() => {
    if (step !== "result" && step !== "cast-visual") return null;
    void resultTick;
    return readPendingReading();
  }, [step, resultTick]);

  useEffect(() => {
    if (spreadSlug && !SIGILVEIN_SPREAD_BY_SLUG[spreadSlug]) {
      router.replace("/arcane-tools/sigilvein/read");
    }
  }, [spreadSlug, router]);

  function goTo(nextStep: FlowStep, slug?: string) {
    const slugParam = slug ?? spreadSlug;
    if (nextStep !== "shuffle") {
      setPouchActive(false);
      setCastReady(false);
    }
    if (nextStep !== "result" && nextStep !== "cast-visual") clearPendingReading();

    if (!slugParam || nextStep === "spread") {
      router.push("/arcane-tools/sigilvein/read");
      return;
    }
    if (nextStep === "question") {
      router.push(`/arcane-tools/sigilvein/read?spread=${slugParam}`);
      return;
    }
    router.push(`/arcane-tools/sigilvein/read?spread=${slugParam}&step=${nextStep}`);
  }

  function handleCast() {
    if (!spread || !spreadSlug) return;

    const userKey = getDailyUserKey(userId);
    const date = localDateKey();

    if (castMode === "daily_seeded") {
      const storageKey = dailyCastStorageKey(spreadSlug, userKey, date);
      try {
        const existing = sessionStorage.getItem(storageKey);
        if (existing) {
          sessionStorage.setItem(PENDING_READING_KEY, existing);
          setDailyLocked(true);
          setResultTick((n) => n + 1);
          router.push(`/arcane-tools/sigilvein/read?spread=${spreadSlug}&step=result`);
          return;
        }
      } catch {
        /* ignore */
      }
    }

    if (castMode === "manual") {
      const incomplete = manualPicks.some((p) => !p.runeSlug);
      if (incomplete) return;
      const slugs = manualPicks.map((p) => p.runeSlug);
      if (new Set(slugs).size !== slugs.length) return;
    }

    const runPouch = castMode !== "manual" && !lowStim;
    if (runPouch) {
      setPouchActive(true);
      setCastReady(false);
      return;
    }

    executeCast(userKey, date);
  }

  function executeCast(userKey: string, date: string) {
    if (!spread || !spreadSlug) return;

    const castRunes = performCast({
      spreadSlug,
      castMode,
      shadowMode,
      userId: castMode === "daily_seeded" ? userKey : userId,
      localDate: date,
      manualSelections:
        castMode === "manual"
          ? manualPicks.map((p) => ({ runeSlug: p.runeSlug, orientation: p.orientation }))
          : undefined,
    });

    const payload = buildSigilveinReadingPayload({
      spreadSlug,
      question,
      castMode,
      shadowMode,
      displayMode,
      themeSlug,
      castRunes,
    });

    try {
      sessionStorage.setItem(PENDING_READING_KEY, JSON.stringify(payload));
      if (castMode === "daily_seeded") {
        const storageKey = dailyCastStorageKey(spreadSlug, userKey, date);
        sessionStorage.setItem(storageKey, JSON.stringify(payload));
        setDailyLocked(true);
      }
    } catch {
      /* ignore */
    }

    setResultTick((n) => n + 1);
    const nextStep = showScatterVisual ? "cast-visual" : "result";
    if (nextStep === "cast-visual") setCastVisualReady(false);
    router.push(`/arcane-tools/sigilvein/read?spread=${spreadSlug}&step=${nextStep}`);
  }

  function clearDailyCast() {
    if (!spreadSlug) return;
    const userKey = getDailyUserKey(userId);
    const date = localDateKey();
    try {
      sessionStorage.removeItem(dailyCastStorageKey(spreadSlug, userKey, date));
      clearPendingReading();
      setDailyLocked(false);
    } catch {
      /* ignore */
    }
    goTo("shuffle");
  }

  async function handleSave() {
    if (!resultReading) return;
    setSaving(true);
    setSaveStatus(null);
    const result = await saveSigilveinReading(resultReading, journalNotes);
    setSaving(false);
    if (!result.ok) {
      setSaveStatus(result.error);
      return;
    }
    clearPendingReading();
    if (result.data?.readingId) {
      router.push(`/arcane-tools/sigilvein/reading/${result.data.readingId}`);
    }
  }

  const shadowHelp =
    "A shadow glyph is not a curse. It may reflect blockage, hidden process, inversion, delay, misuse, imbalance, or a quieter lesson beneath the clear signal.";

  if (spreadSlug && !SIGILVEIN_SPREAD_BY_SLUG[spreadSlug]) return null;

  if (step === "cast-visual" && resultReading && spreadSlug) {
    return (
      <div className={cn(lowStim && styles.lowStim, "space-y-6")}>
        <SigilveinScatterCast
          spreadSlug={spreadSlug}
          castRunes={resultReading.castRunes}
          seed={resultReading.generatedAt}
          backgroundSlug={settings.castingBackgroundSlug}
          customBackgroundUrl={settings.customBackgroundUrl}
          customBackgroundDataUrl={settings.customBackgroundDataUrl}
          dimBackground={settings.dimBackground}
          lowStim={lowStim}
          scatterEnabled={settings.scatterAnimation}
          forceGlyphFallback={settings.forceGlyphFallback}
          onComplete={() => setCastVisualReady(true)}
        />
        <p className="text-xs text-muted-foreground text-center">
          Decorative scatter rotation is not a reversed rune. Orientation is Clear or Shadow Signal only.
        </p>
        <div className={styles.stepNav}>
          <CommandButton
            onClick={() => goTo("result")}
            disabled={!castVisualReady && showScatterVisual}
          >
            {castVisualReady ? "View Signal Return" : "Sorting…"}
          </CommandButton>
          <CommandButton variant="secondary" onClick={() => goTo("shuffle")}>
            Back
          </CommandButton>
        </div>
        <SigilveinSafetyNotice compact />
      </div>
    );
  }

  if (step === "result" && resultReading) {
    return (
      <div className={cn(lowStim && styles.lowStim)}>
        {castMode === "daily_seeded" && dailyLocked ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Daily seeded cast for today. This is a design feature, not fate.{" "}
            <button type="button" className="text-primary hover:underline" onClick={clearDailyCast}>
              Clear and recast
            </button>
          </p>
        ) : null}
        {!isAuthenticated ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Log in to save this signal privately. Unsaved readings remain in this session only.
          </p>
        ) : (
          <label className="mb-4 block text-sm">
            Journal note (optional)
            <textarea
              value={journalNotes}
              onChange={(e) => setJournalNotes(e.target.value)}
              rows={3}
              className={cn(styles.textarea, "mt-1 w-full")}
              placeholder="What returns from the vein?"
            />
          </label>
        )}
        <SigilveinReadingResult
          reading={resultReading}
          journalNotes={journalNotes}
          displayMode={displayMode}
          plainLanguage={settings.plainLanguageMode || displayMode === "plain"}
          showCulturalNotes={settings.showCulturalNotes}
          lowStim={lowStim}
          isAuthenticated={isAuthenticated}
          onSave={handleSave}
          saving={saving}
          saveStatus={saveStatus}
          showScatterSummary
          backgroundSlug={settings.castingBackgroundSlug}
          customBackgroundUrl={settings.customBackgroundUrl}
          customBackgroundDataUrl={settings.customBackgroundDataUrl}
          dimBackground={settings.dimBackground}
          forceGlyphFallback={settings.forceGlyphFallback}
        />
      </div>
    );
  }

  if (step === "spread") {
    return (
      <div className={cn(lowStim && styles.lowStim)}>
        <SigilveinSafetyNotice compact />
        <header className="mt-6">
          <h2 className={styles.headerTitle}>Choose Casting Pattern</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Select the shape of the glyph field. The glyphs do not decide for you.
          </p>
        </header>
        <section className="mt-6">
          <SigilveinSpreadPicker spreads={SIGILVEIN_SPREADS} linkMode />
        </section>
      </div>
    );
  }

  if (!spread) return null;

  return (
    <div className={cn(lowStim && styles.lowStim, "space-y-6 pb-8")}>
      <SigilveinSelectedSpreadBanner spread={spread} />

      {step === "question" ? (
        <section className={`${styles.panel} rounded-sm`}>
          <h2 className={styles.sectionLabel}>Question / Intention</h2>
          <label className="mt-4 block text-sm">
            Question, thought, or signal
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What buried signal are you asking SIGILVEIN to return?"
              className={cn(styles.input, "mt-2 w-full")}
            />
          </label>
          <p className="mt-2 text-xs text-muted-foreground">
            A blank question is allowed. The vein can open without forcing language.
          </p>
          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("options")}>Continue</CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("options")}>
              Skip
            </CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("spread")}>
              Change Casting Pattern
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "options" ? (
        <section className={`${styles.panel} rounded-sm space-y-6`}>
          <div>
            <h2 className={styles.sectionLabel}>Cast Options</h2>
          </div>

          <div>
            <p className={styles.sectionLabel}>Cast mode</p>
            <div className={styles.chipGrid}>
              {CAST_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, castMode === opt.id && styles.chipSelected)}
                  onClick={() => setCastMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {CAST_OPTIONS.find((o) => o.id === castMode)?.hint}
            </p>
          </div>

          <div>
            <p className={styles.sectionLabel}>Shadow signals</p>
            <div className={styles.chipGrid}>
              {SHADOW_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, shadowMode === opt.id && styles.chipSelected)}
                  onClick={() => setShadowMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{shadowHelp}</p>
          </div>

          <div>
            <p className={styles.sectionLabel}>Display mode</p>
            <div className={styles.chipGrid}>
              {DISPLAY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={cn(styles.chip, displayMode === opt.id && styles.chipSelected)}
                  onClick={() => setDisplayMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={styles.sectionLabel}>Animation</p>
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
            <CommandButton onClick={() => goTo("shuffle")}>Open the Vein</CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("question")}>
              Back
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "shuffle" ? (
        <section className={`${styles.panel} rounded-sm space-y-4`}>
          <h2 className={styles.sectionLabel}>Open the Vein</h2>
          <p className="text-sm text-muted-foreground">
            {spread.runeCount} glyph{spread.runeCount === 1 ? "" : "s"} · {spread.title} ·{" "}
            {castModeLabel(castMode)} · {shadowModeLabel(shadowMode)} · {displayModeLabel(displayMode)}
          </p>

          {castMode === "manual" ? (
            <SigilveinManualCastPicker key={spread.slug} spread={spread} onChange={setManualPicks} />
          ) : (
            <>
              <SigilveinCastingSurface
                backgroundSlug={settings.castingBackgroundSlug}
                customBackgroundUrl={settings.customBackgroundUrl}
                customBackgroundDataUrl={settings.customBackgroundDataUrl}
                dimBackground={settings.dimBackground}
                className="mt-4 opacity-90"
              />
              <SigilveinPouchDraw
                active={pouchActive}
                lowStim={lowStim}
                onSettled={() => {
                  setCastReady(true);
                  executeCast(getDailyUserKey(userId), localDateKey());
                }}
              />
            </>
          )}

          <div className={styles.stepNav}>
            {castMode === "manual" ? (
              <CommandButton
                onClick={handleCast}
                disabled={manualPicks.some((p) => !p.runeSlug)}
              >
                Cast Glyphs
              </CommandButton>
            ) : !pouchActive ? (
              <CommandButton onClick={handleCast}>Cast Glyphs</CommandButton>
            ) : castReady ? null : (
              <CommandButton disabled>Casting…</CommandButton>
            )}
            <CommandButton variant="secondary" onClick={() => goTo("options")}>
              Back
            </CommandButton>
          </div>
        </section>
      ) : null}

      {step === "result" && !resultReading ? (
        <section className={`${styles.panel} rounded-sm`}>
          <p className="text-sm text-muted-foreground">No reading in session. Cast glyphs to continue.</p>
          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("shuffle")}>Return to Cast</CommandButton>
            <Link href="/arcane-tools/sigilvein/read">
              <CommandButton variant="secondary">New Cast</CommandButton>
            </Link>
          </div>
        </section>
      ) : null}

      <SigilveinSafetyNotice compact />
    </div>
  );
}
