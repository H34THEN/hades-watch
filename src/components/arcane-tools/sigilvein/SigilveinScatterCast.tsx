"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SigilveinCastingSurface } from "@/components/arcane-tools/sigilvein/SigilveinCastingSurface";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import {
  getScatterPlacements,
  getSortedPlacements,
  type SigilveinScatteredRunePlacement,
} from "@/lib/arcane-tools/sigilvein/layout";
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
  backgroundSlug,
  customBackgroundUrl,
  customBackgroundDataUrl,
  dimBackground = true,
  lowStim = false,
  scatterEnabled = true,
  forceGlyphFallback = false,
  onComplete,
  showStatus = true,
  initialState,
  themeSlug,
}: {
  spreadSlug: string;
  castRunes: SigilveinCastRune[];
  seed: string;
  backgroundSlug: string;
  customBackgroundUrl?: string;
  customBackgroundDataUrl?: string;
  dimBackground?: boolean;
  lowStim?: boolean;
  scatterEnabled?: boolean;
  forceGlyphFallback?: boolean;
  onComplete?: () => void;
  showStatus?: boolean;
  initialState?: SigilveinCastVisualState;
  themeSlug?: string;
}) {
  const skipScatter = lowStim || !scatterEnabled;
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

  const [visualState, setVisualState] = useState<SigilveinCastVisualState>(
    initialState ?? (skipScatter ? "sorted" : "idle"),
  );
  const [placements, setPlacements] = useState<DisplayPlacement[]>(
    skipScatter ? sortedPlacements : scatterPlacements,
  );

  const startedRef = useRef(false);

  const advance = useCallback(() => {
    if (skipScatter) {
      setVisualState("sorted");
      setPlacements(sortedPlacements);
      onComplete?.();
      return;
    }
    setVisualState("casting");
    window.setTimeout(() => {
      setVisualState("scattered");
      setPlacements(scatterPlacements);
    }, 200);
    window.setTimeout(() => {
      setVisualState("sorting");
      setPlacements(sortedPlacements);
    }, 1200);
    window.setTimeout(() => {
      setVisualState("sorted");
      onComplete?.();
    }, 2000);
  }, [skipScatter, scatterPlacements, sortedPlacements, onComplete]);

  useEffect(() => {
    if (initialState === "sorted" || startedRef.current) return;
    startedRef.current = true;
    advance();
  }, [advance, initialState]);

  const statusText =
    visualState === "casting"
      ? "The vein opens…"
      : visualState === "scattered"
        ? "The glyphs settle across the surface."
        : visualState === "sorting"
          ? "Sorting into pattern…"
          : visualState === "sorted"
            ? "Pattern assembled."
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
          return (
            <div
              key={`${place.runeSlug}-${place.positionId ?? place.x}`}
              className={cn(sigilStyles.runeStone, skipScatter && sigilStyles.runeStoneNoMotion)}
              style={{
                left: `${place.x}%`,
                top: `${place.y}%`,
                zIndex: place.zIndex,
                transform: `translate(-50%, -50%) rotate(${visualState === "sorted" ? 0 : place.rotation}deg) scale(${place.scale})`,
              }}
            >
              <SigilveinRuneIcon
                runeSlug={rune.slug}
                glyph={rune.unicodeGlyph}
                runeName={rune.runeName}
                size={144}
                variant="spread"
                orientation={cast?.orientation}
                forceFallback={forceGlyphFallback}
                themeSlug={themeSlug}
                lowStim={lowStim}
                priority
              />
              {visualState === "sorted" && place.label ? (
                <span className={sigilStyles.runeStoneLabel}>{place.label}</span>
              ) : null}
              {visualState === "sorted" && cast ? (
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
