"use client";

import { useCallback, useEffect, useState } from "react";
import { SIGILVEIN_PENDING_SCATTER_KEY } from "@/lib/arcane-tools/sigilvein/reading";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SigilveinCastControlBar } from "@/components/arcane-tools/sigilvein/SigilveinCastControlBar";
import { SigilveinCastVisualSettingsRow } from "@/components/arcane-tools/sigilvein/SigilveinCastVisualSettingsRow";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import { SigilveinScatterCast } from "@/components/arcane-tools/sigilvein/SigilveinScatterCast";
import { SigilveinSelectedSpreadBanner } from "@/components/arcane-tools/sigilvein/SigilveinSelectedSpreadBanner";
import styles from "@/components/arcane-tools/oracle.module.css";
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
  themeSlug,
  forceGlyphFallback,
  onBack,
}: {
  spreadSlug: string;
  reading: SigilveinReadingPayload;
  lowStim: boolean;
  themeSlug?: string;
  forceGlyphFallback?: boolean;
  onBack: () => void;
}) {
  const router = useRouter();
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
    <div className={cn(lowStim && styles.lowStim, "space-y-4")}>
      <SigilveinSelectedSpreadBanner spread={spread} />

      <SigilveinCastControlBar
        visualState={visualState}
        canCast={canCast}
        canOrganize={canOrganize}
        canContinue={canContinue}
        onBack={onBack}
        onCast={handleCast}
        onOrganize={handleOrganize}
        onContinue={handleContinue}
      />

      <SigilveinCastVisualSettingsRow settings={liveSettings} onChange={handleSettingsPatch} />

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
      />

      {visualState === "scattered" ? (
        <div className="space-y-1 text-xs text-muted-foreground">
          <p>The stones are scattered. You may sit with the field before organizing the cast.</p>
          <p>Scatter placement is visual only. Press Organize when you are ready to read the selected pattern.</p>
        </div>
      ) : null}

      {visualState === "sorted" ? (
        <section className="space-y-4 border-t border-border pt-4">
          <SigilveinReadingResult
            reading={reading}
            displayMode={reading.displayMode}
            lowStim={lowStim}
            forceGlyphFallback={forceGlyphFallback}
            themeSlug={themeSlug}
          />
          <p className="text-sm">
            <Link href={`/arcane-tools/sigilvein/read?spread=${spreadSlug}&step=result`} className="text-primary hover:underline">
              Continue to save &amp; export
            </Link>
          </p>
        </section>
      ) : null}

      <p className="text-center text-xs text-muted-foreground">
        Decorative scatter rotation is not a reversed rune. Orientation is Clear or Shadow Signal only.
      </p>

      <SigilveinSafetyNotice compact />
    </div>
  );
}
