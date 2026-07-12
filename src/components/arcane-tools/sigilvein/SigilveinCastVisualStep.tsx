"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SigilveinCastControlBar } from "@/components/arcane-tools/sigilvein/SigilveinCastControlBar";
import { SigilveinCastVisualSettingsRow } from "@/components/arcane-tools/sigilvein/SigilveinCastVisualSettingsRow";
import { SigilveinCompactSpreadStrip } from "@/components/arcane-tools/sigilvein/SigilveinCompactSpreadStrip";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { SigilveinSafetyDropdown } from "@/components/arcane-tools/sigilvein/SigilveinSafetyDropdown";
import { SigilveinScatterCast } from "@/components/arcane-tools/sigilvein/SigilveinScatterCast";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { SIGILVEIN_PENDING_SCATTER_KEY } from "@/lib/arcane-tools/sigilvein/reading";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import {
  loadSigilveinSettings,
  runeCastSizePx,
  saveSigilveinSettings,
} from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinCastVisualState, SigilveinReadingPayload, SigilveinUserSettings } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinCastVisualStep({
  spreadSlug,
  reading,
  lowStim,
  forceGlyphFallback,
  onBack,
}: {
  spreadSlug: string;
  reading: SigilveinReadingPayload;
  lowStim: boolean;
  forceGlyphFallback?: boolean;
  onBack: () => void;
}) {
  const router = useRouter();
  const { themeSlug } = useSigilveinTheme();
  const spread = SIGILVEIN_SPREAD_BY_SLUG[spreadSlug];
  const [liveSettings, setLiveSettings] = useState<SigilveinUserSettings>(() => loadSigilveinSettings());
  const [visualState, setVisualState] = useState<SigilveinCastVisualState>(() => {
    if (typeof window === "undefined") return "idle";
    try {
      if (sessionStorage.getItem(SIGILVEIN_PENDING_SCATTER_KEY)) {
        sessionStorage.removeItem(SIGILVEIN_PENDING_SCATTER_KEY);
        const settings = loadSigilveinSettings();
        const animate = settings.scatterAnimation && !lowStim;
        return animate ? "casting" : "scattered";
      }
    } catch {
      /* ignore */
    }
    return "idle";
  });

  const runePx = runeCastSizePx(liveSettings.runeCastSize);
  const animateScatter = liveSettings.scatterAnimation && !lowStim;

  useEffect(() => {
    if (visualState !== "casting") return;
    const timer = window.setTimeout(() => setVisualState("scattered"), 200);
    return () => window.clearTimeout(timer);
  }, [visualState]);

  const canCast = visualState === "idle" || visualState === "scattered" || visualState === "sorted";
  const canOrganize = visualState === "scattered";
  const canContinue = visualState === "sorted";

  const statusHint = useMemo(() => {
    if (visualState === "scattered") {
      return "Stones scattered — press Organize when ready. Scatter placement is visual only.";
    }
    if (visualState === "casting" || visualState === "sorting") {
      return "Cast in motion…";
    }
    if (visualState === "sorted") {
      return "Pattern organized — read position meanings below or continue to save.";
    }
    return null;
  }, [visualState]);

  const handleCast = useCallback(() => {
    if (!canCast) return;
    if (animateScatter) {
      setVisualState("casting");
      window.setTimeout(() => setVisualState("scattered"), 200);
    } else {
      setVisualState("scattered");
    }
  }, [animateScatter, canCast]);

  const handleOrganize = useCallback(() => {
    if (visualState !== "scattered") return;
    if (animateScatter) {
      setVisualState("sorting");
      window.setTimeout(() => setVisualState("sorted"), 650);
    } else {
      setVisualState("sorted");
    }
  }, [animateScatter, visualState]);

  function handleSettingsPatch(patch: Partial<SigilveinUserSettings>) {
    setLiveSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSigilveinSettings(next);
      return next;
    });
  }

  function handleContinue() {
    router.push(`/arcane-tools/sigilvein/read?spread=${spreadSlug}&step=result`);
  }

  if (!spread) return null;

  return (
    <div className={cn(lowStim && styles.lowStim, sigilStyles.castViewport)}>
      <SigilveinCastControlBar
        visualState={visualState}
        canCast={canCast}
        canOrganize={canOrganize}
        canContinue={canContinue}
        statusHint={statusHint}
        onBack={onBack}
        onCast={handleCast}
        onOrganize={handleOrganize}
        onContinue={handleContinue}
        leadingSlot={
          <>
            <SigilveinSafetyDropdown />
            <SigilveinCompactSpreadStrip spread={spread} />
          </>
        }
        settingsSlot={
          <SigilveinCastVisualSettingsRow
            compact
            settings={liveSettings}
            onChange={handleSettingsPatch}
          />
        }
      />

      <div className={sigilStyles.castSurfaceWrap}>
        <SigilveinScatterCast
          spreadSlug={spreadSlug}
          castRunes={reading.castRunes}
          seed={reading.generatedAt}
          visualState={visualState}
          backgroundSlug={liveSettings.castingBackgroundSlug}
          customBackgroundUrl={liveSettings.customBackgroundUrl}
          customBackgroundDataUrl={liveSettings.customBackgroundDataUrl}
          dimBackground={liveSettings.dimBackground}
          lowStim={lowStim}
          forceGlyphFallback={forceGlyphFallback}
          themeSlug={themeSlug}
          runeCastSizePx={runePx}
          interactive
          showStatus={false}
        />
      </div>

      {visualState === "sorted" ? (
        <section className="mt-3 space-y-3 border-t border-border pt-3 overflow-y-auto max-h-[42dvh]">
          <SigilveinReadingResult
            reading={reading}
            displayMode={reading.displayMode}
            lowStim={lowStim}
            forceGlyphFallback={forceGlyphFallback}
            themeSlug={themeSlug}
            compactSafety
          />
          <p className="text-sm">
            <Link href={`/arcane-tools/sigilvein/read?spread=${spreadSlug}&step=result`} className="text-primary hover:underline">
              Continue to save &amp; export
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
