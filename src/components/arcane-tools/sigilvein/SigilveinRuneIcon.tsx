"use client";

import { useState } from "react";
import Image from "next/image";
import {
  getSigilveinRuneAlt,
  resolveSigilveinRuneImagePath,
  sizeToPixels,
  variantToSize,
  type SigilveinRuneIconVariant,
} from "@/lib/arcane-tools/sigilvein/assets";
import { useSigilveinThemeSlug } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import type { SigilveinRuneOrientation } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";

export type SigilveinRuneIconProps = {
  runeSlug: string;
  glyph: string;
  runeName: string;
  size?: 48 | 96 | 144 | 256 | 512;
  /** Render at this pixel size while loading nearest asset tier from `size` */
  displaySizePx?: number;
  orientation?: SigilveinRuneOrientation;
  variant?: SigilveinRuneIconVariant;
  themeSlug?: string;
  showLabel?: boolean;
  showFallbackFrame?: boolean;
  forceFallback?: boolean;
  lowStim?: boolean;
  className?: string;
  priority?: boolean;
};

export function SigilveinRuneIcon({
  runeSlug,
  glyph,
  runeName,
  size,
  displaySizePx,
  orientation,
  variant,
  themeSlug: themeSlugProp,
  showLabel = false,
  showFallbackFrame = true,
  forceFallback = false,
  lowStim = false,
  className,
  priority = false,
}: SigilveinRuneIconProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const ctxThemeSlug = useSigilveinThemeSlug(themeSlugProp);
  const assetPx = sizeToPixels(size ?? variantToSize(variant));
  const renderPx = displaySizePx ?? assetPx;
  const { path: src, resolvedTheme } = resolveSigilveinRuneImagePath(
    runeSlug,
    assetPx as 48 | 96 | 144 | 256 | 512,
    ctxThemeSlug,
  );
  const alt = getSigilveinRuneAlt(runeSlug, resolvedTheme) || `Rune ${runeName}, SIGILVEIN glyph icon`;
  const useImage = !forceFallback && !imageFailed && src;

  const ariaOrientation =
    orientation === "shadow" ? "Shadow Signal" : orientation === "upright" ? "Clear Signal" : undefined;

  const frameClass = cn(
    "inline-flex flex-col items-center justify-center shrink-0",
    showFallbackFrame && styles.runeGlyphFrame,
    orientation === "shadow" && !lowStim && styles.runeShadowBadge,
    orientation === "shadow" && lowStim && "ring-1 ring-primary/50",
    className,
  );

  const iconInner = useImage ? (
    <Image
      src={src}
      alt={alt}
      width={renderPx}
      height={renderPx}
      className={cn(sigilStyles.runeImg, "w-full h-full")}
      style={{ width: renderPx, height: renderPx, maxWidth: renderPx, maxHeight: renderPx }}
      onError={() => setImageFailed(true)}
      unoptimized
      priority={priority}
      data-theme={resolvedTheme}
    />
  ) : (
    <span
      className="font-serif leading-none select-none"
      style={{ fontSize: Math.round(renderPx * 0.55) }}
      aria-hidden={!!ariaOrientation}
      data-theme={resolvedTheme}
    >
      {glyph}
    </span>
  );

  return (
    <span
      className={frameClass}
      style={{ width: showLabel ? undefined : renderPx, minWidth: renderPx }}
      role={useImage ? undefined : "img"}
      aria-label={ariaOrientation ? `Rune ${runeName}, ${ariaOrientation}` : `Rune ${runeName}`}
      data-theme={resolvedTheme}
    >
      <span className="inline-flex items-center justify-center" style={{ width: renderPx, height: renderPx }}>
        {iconInner}
      </span>
      {showLabel ? (
        <span className="mt-1 text-xs text-center leading-tight">
          <span className="block font-medium">{runeName}</span>
          {glyph ? (
            <span className="text-muted-foreground sr-only">{glyph}</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
