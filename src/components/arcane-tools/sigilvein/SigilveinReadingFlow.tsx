"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SigilveinCastingSurface } from "@/components/arcane-tools/sigilvein/SigilveinCastingSurface";
import { SigilveinCastOptionsCollapsible } from "@/components/arcane-tools/sigilvein/SigilveinCastOptionsCollapsible";
import { SigilveinCompactSpreadStrip } from "@/components/arcane-tools/sigilvein/SigilveinCompactSpreadStrip";
import { SigilveinCirceJournalSavePanel } from "@/components/arcane-tools/sigilvein/SigilveinCirceJournalSavePanel";
import { SigilveinCastVisualStep } from "@/components/arcane-tools/sigilvein/SigilveinCastVisualStep";
import { SigilveinManualCastPicker, type ManualPick } from "@/components/arcane-tools/sigilvein/SigilveinManualCastPicker";
import { SigilveinPouchDraw } from "@/components/arcane-tools/sigilvein/SigilveinPouchDraw";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { SigilveinSafetyDropdown } from "@/components/arcane-tools/sigilvein/SigilveinSafetyDropdown";
import { SigilveinSpreadPicker } from "@/components/arcane-tools/sigilvein/SigilveinSpreadPicker";
import { SigilveinSelectedSpreadBanner } from "@/components/arcane-tools/sigilvein/SigilveinSelectedSpreadBanner";
import { SigilveinThemeSelect } from "@/components/arcane-tools/sigilvein/SigilveinThemeSelect";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { saveSigilveinReading } from "@/lib/actions/sigilvein";
import { shadowModeLabel } from "@/lib/arcane-tools/sigilvein/casting";
import {
  buildSigilveinReadingPayload,
  dailyCastStorageKey,
  getDailyUserKey,
  localDateKey,
  performCast,
  SIGILVEIN_PENDING_READING_KEY,
  SIGILVEIN_PENDING_SCATTER_KEY,
} from "@/lib/arcane-tools/sigilvein/reading";
import { loadSigilveinSettings, castModeLabel } from "@/lib/arcane-tools/sigilvein/settings";
import { SIGILVEIN_SPREAD_BY_SLUG, SIGILVEIN_SPREADS } from "@/lib/arcane-tools/sigilvein/spreads";
import type {
  SigilveinCastMode,
  SigilveinDisplayMode,
  SigilveinReadingPayload,
  SigilveinShadowMode,
} from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

type FlowStep = "spread" | "question" | "shuffle" | "cast-visual" | "result";

const PENDING_READING_KEY = SIGILVEIN_PENDING_READING_KEY;

function stepFromParams(spreadSlug: string | null, stepParam: string | null): FlowStep {
  if (!spreadSlug || !SIGILVEIN_SPREAD_BY_SLUG[spreadSlug]) return "spread";
  if (stepParam === "options") return "question";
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
  const [resultTick, setResultTick] = useState(0);

  const lowStim = cardAnimation === "off" || settings.plainLanguageMode;
  const useCastVisualStep = settings.scatterAnimation;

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

    if (nextStep === "spread") {
      router.push("/arcane-tools/sigilvein/read");
      return;
    }
    if (!slugParam) return;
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
    const nextStep = useCastVisualStep ? "cast-visual" : "result";
    if (nextStep === "cast-visual") {
      try {
        sessionStorage.setItem(SIGILVEIN_PENDING_SCATTER_KEY, "1");
      } catch {
        /* ignore */
      }
    }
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
    const payload = { ...resultReading, themeSlug };
    const result = await saveSigilveinReading(payload, journalNotes);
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

  if (step === "spread") {
    return (
      <section className={`${styles.panel} rounded-sm space-y-4`}>
        <h2 className={styles.sectionLabel}>Choose a casting pattern</h2>
        <p className="text-sm text-muted-foreground">
          Select a spread to open the vein. You can change patterns before casting.
        </p>
        <SigilveinSpreadPicker
          spreads={SIGILVEIN_SPREADS}
          onSelect={(slug) => goTo("question", slug)}
        />
        <Link href="/arcane-tools/sigilvein" className="text-sm text-primary hover:underline">
          Back to SIGILVEIN hub
        </Link>
      </section>
    );
  }

  if (step === "cast-visual" && resultReading && spreadSlug) {
    return (
      <SigilveinCastVisualStep
        key={resultReading.generatedAt}
        spreadSlug={spreadSlug}
        reading={resultReading}
        lowStim={lowStim}
        forceGlyphFallback={settings.forceGlyphFallback}
        onBack={() => goTo("shuffle")}
      />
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
        {isAuthenticated && settings.enableCirceJournalEcho ? (
          <SigilveinCirceJournalSavePanel reading={resultReading} journalNotes={journalNotes} />
        ) : null}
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

  if (spreadSlug && !SIGILVEIN_SPREAD_BY_SLUG[spreadSlug]) return null;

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

          <SigilveinCastOptionsCollapsible
            castMode={castMode}
            shadowMode={shadowMode}
            displayMode={displayMode}
            cardAnimation={cardAnimation}
            onCastModeChange={setCastMode}
            onShadowModeChange={setShadowMode}
            onDisplayModeChange={setDisplayMode}
            onCardAnimationChange={setCardAnimation}
          />

          <div className="mt-4">
            <SigilveinThemeSelect compact showPreview={false} />
          </div>

          <div className={cn(styles.stepNav, "mt-6")}>
            <CommandButton onClick={() => goTo("shuffle")}>Open the Vein</CommandButton>
            <CommandButton variant="secondary" onClick={() => goTo("spread")}>
              Change Casting Pattern
            </CommandButton>
          </div>

          <div className="mt-4">
            <SigilveinSafetyDropdown />
          </div>
        </section>
      ) : null}

      {step === "shuffle" ? (
        <section className={cn(sigilStyles.castViewport, `${styles.panel} rounded-sm`)}>
          <div className={sigilStyles.castCompactTopRow}>
            <SigilveinSafetyDropdown />
            <SigilveinCompactSpreadStrip
              spread={spread}
              meta={`${castModeLabel(castMode)} · ${shadowModeLabel(shadowMode)}`}
            />
          </div>

          <div className={sigilStyles.castControlRow}>
            <div className={sigilStyles.castButtonGroup}>
              {castMode === "manual" ? (
                <CommandButton
                  size="sm"
                  onClick={handleCast}
                  disabled={manualPicks.some((p) => !p.runeSlug)}
                >
                  Cast Glyphs
                </CommandButton>
              ) : !pouchActive ? (
                <CommandButton size="sm" onClick={handleCast}>
                  Cast Glyphs
                </CommandButton>
              ) : castReady ? null : (
                <CommandButton size="sm" disabled>
                  Casting…
                </CommandButton>
              )}
              <CommandButton size="sm" variant="secondary" onClick={() => goTo("question")}>
                Back
              </CommandButton>
            </div>
            <SigilveinThemeSelect compact />
          </div>

          {castMode === "manual" ? (
            <SigilveinManualCastPicker key={spread.slug} spread={spread} onChange={setManualPicks} />
          ) : (
            <div className={sigilStyles.castSurfaceWrap}>
              <SigilveinCastingSurface
                backgroundSlug={settings.castingBackgroundSlug}
                customBackgroundUrl={settings.customBackgroundUrl}
                customBackgroundDataUrl={settings.customBackgroundDataUrl}
                dimBackground={settings.dimBackground}
                className="opacity-90"
              />
              <SigilveinPouchDraw
                active={pouchActive}
                lowStim={lowStim}
                onSettled={() => {
                  setCastReady(true);
                  executeCast(getDailyUserKey(userId), localDateKey());
                }}
              />
            </div>
          )}
        </section>
      ) : null}

      {step === "result" && !resultReading ? (
        <section className={`${styles.panel} rounded-sm`}>
          <SigilveinSafetyDropdown />
          <p className="mt-3 text-sm text-muted-foreground">No reading in session. Cast glyphs to continue.</p>
          <div className={styles.stepNav}>
            <CommandButton onClick={() => goTo("shuffle")}>Return to Cast</CommandButton>
            <Link href="/arcane-tools/sigilvein">
              <CommandButton variant="secondary">New Cast</CommandButton>
            </Link>
          </div>
          <SigilveinSafetyDropdown />
        </section>
      ) : null}
    </div>
  );
}
