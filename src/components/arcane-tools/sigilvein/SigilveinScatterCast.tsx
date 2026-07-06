"use client";

import { useEffect, useMemo, useState } from "react";
import { SigilveinCastingSurface } from "@/components/arcane-tools/sigilvein/SigilveinCastingSurface";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import {
  getScatterPlacements,
  getSortedPlacements,
  type SigilveinScatteredRunePlacement,
} from "@/lib/arcane-tools/sigilvein/layout";
import { runeCastAssetTier, runeCastSizePx } from "@/lib/arcane-tools/sigilvein/settings";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import type { SigilveinCastRune, SigilveinCastVisualState } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

type DisplayPlacement = SigilveinScatteredRunePlacement & {
  label?: string;
  orientation?: "upright" | "shadow";
};

export function SigilveinScatterCast({
  spreadSlug,
  castRunes,
  seed,
  visualState,
  backgroundSlug,
  customBackgroundUrl,
  customBackgroundDataUrl,
  dimBackground = true,
  lowStim = false,
  forceGlyphFallback = false,
  showStatus = true,
  initialState,
  themeSlug,
  runeCastSizePx: runePxProp,
  interactive = false,
  replayAutoOrganize = false,
}: {
  spreadSlug: string;
  castRunes: SigilveinCastRune[];
  seed: string;
  visualState?: SigilveinCastVisualState;
  backgroundSlug: string;
  customBackgroundUrl?: string;
  customBackgroundDataUrl?: string;
  dimBackground?: boolean;
  lowStim?: boolean;
  forceGlyphFallback?: boolean;
  showStatus?: boolean;
  initialState?: SigilveinCastVisualState;
  themeSlug?: string;
  runeCastSizePx?: number;
  /** Manual organize — no auto sort during live cast */
  interactive?: boolean;
  /** Replay mode: optional auto-organize animation */
  replayAutoOrganize?: boolean;
}) {
  const runePx = runePxProp ?? runeCastSizePx("medium");
  const assetTier = runeCastAssetTier(runePx);

  const [replayState, setReplayState] = useState<SigilveinCastVisualState | null>(null);

  const sortedPlacements = useMemo(
    () =>
      getSortedPlacements(spreadSlug, castRunes).map((p, i) => ({
        ...p,
        orientation: castRunes[i]?.orientation,
      })),
    [spreadSlug, castRunes],
  );

  const scatterPlacements = useMemo(
    () =>
      getScatterPlacements(castRunes, seed).map((p, i) => ({
        ...p,
        orientation: castRunes[i]?.orientation,
      })),
    [castRunes, seed],
  );

  const effectiveState: SigilveinCastVisualState =
    visualState ?? replayState ?? initialState ?? "idle";

  useEffect(() => {
    if (interactive || !replayAutoOrganize || lowStim) return;
    let cancelled = false;
    const timers: number[] = [];

    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms));
    };

    schedule(() => setReplayState("casting"), 0);
    schedule(() => setReplayState("scattered"), 200);
    schedule(() => setReplayState("sorting"), 1400);
    schedule(() => setReplayState("sorted"), 2100);

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [interactive, replayAutoOrganize, lowStim, spreadSlug, seed]);

  const placements: DisplayPlacement[] = useMemo(() => {
    if (effectiveState === "idle") return [];
    if (effectiveState === "sorted" || effectiveState === "sorting") return sortedPlacements;
    return scatterPlacements;
  }, [effectiveState, scatterPlacements, sortedPlacements]);

  const noMotion = lowStim || effectiveState === "sorted";

  const statusText =
    effectiveState === "casting"
      ? "The vein opens…"
      : effectiveState === "scattered"
        ? interactive
          ? "The glyphs settle across the surface."
          : "The glyphs settle across the surface."
        : effectiveState === "sorting"
          ? "Sorting into pattern…"
          : effectiveState === "sorted"
            ? "Pattern assembled."
            : interactive && effectiveState === "idle"
              ? "Press Cast Glyphs when ready."
              : null;

  return (
    <div>
      <SigilveinCastingSurface
        backgroundSlug={backgroundSlug}
        customBackgroundUrl={customBackgroundUrl}
        customBackgroundDataUrl={customBackgroundDataUrl}
        dimBackground={dimBackground}
      >
        {placements.map((place) => {
          const rune = SIGILVEIN_RUNE_BY_SLUG[place.runeSlug];
          if (!rune) return null;
          const cast = castRunes.find((c) => c.runeSlug === place.runeSlug);
          const rotation =
            effectiveState === "sorted" || effectiveState === "sorting" ? 0 : place.rotation;
          return (
            <div
              key={`${place.runeSlug}-${place.positionId ?? place.x}`}
              className={cn(sigilStyles.runeStone, noMotion && sigilStyles.runeStoneNoMotion)}
              style={{
                left: `${place.x}%`,
                top: `${place.y}%`,
                zIndex: place.zIndex,
                transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${place.scale})`,
              }}
            >
              <SigilveinRuneIcon
                runeSlug={rune.slug}
                glyph={rune.unicodeGlyph}
                runeName={rune.runeName}
                size={assetTier}
                displaySizePx={runePx}
                variant="spread"
                orientation={cast?.orientation}
                forceFallback={forceGlyphFallback}
                themeSlug={themeSlug}
                lowStim={lowStim}
                priority
              />
              {(effectiveState === "sorted" || effectiveState === "sorting") && place.label ? (
                <span className={sigilStyles.runeStoneLabel}>{place.label}</span>
              ) : null}
              {effectiveState === "sorted" && cast ? (
                <span className="sr-only">
                  {rune.runeName}, {orientationLabel(cast.orientation)}
                </span>
              ) : null}
            </div>
          );
        })}
      </SigilveinCastingSurface>
      {showStatus && statusText ? (
        <p className={sigilStyles.scatterStatus} aria-live="polite">
          {statusText}
        </p>
      ) : null}
    </div>
  );
}
