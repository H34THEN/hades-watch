"use client";

import { useState } from "react";
import Image from "next/image";
import {
  getSigilveinRuneAlt,
  getSigilveinRuneImagePath,
  sizeToPixels,
  variantToSize,
  type SigilveinRuneIconVariant,
} from "@/lib/arcane-tools/sigilvein/assets";
import type { SigilveinRuneOrientation } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";

export type SigilveinRuneIconProps = {
  runeSlug: string;
  glyph: string;
  runeName: string;
  size?: 48 | 96 | 144 | 256 | 512;
  orientation?: SigilveinRuneOrientation;
  variant?: SigilveinRuneIconVariant;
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
  orientation,
  variant,
  showLabel = false,
  showFallbackFrame = true,
  forceFallback = false,
  lowStim = false,
  className,
  priority = false,
}: SigilveinRuneIconProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const px = sizeToPixels(size ?? variantToSize(variant));
  const alt = getSigilveinRuneAlt(runeSlug) || `Rune ${runeName}, SIGILVEIN glyph icon`;
  const src = getSigilveinRuneImagePath(runeSlug, px as 48 | 96 | 144 | 256 | 512);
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
      width={px}
      height={px}
      className={cn(sigilStyles.runeImg, "w-full h-full")}
      style={{ width: px, height: px, maxWidth: px, maxHeight: px }}
      onError={() => setImageFailed(true)}
      unoptimized
      priority={priority}
    />
  ) : (
    <span
      className="font-serif leading-none select-none"
      style={{ fontSize: Math.round(px * 0.55) }}
      aria-hidden={!!ariaOrientation}
    >
      {glyph}
    </span>
  );

  return (
    <span
      className={frameClass}
      style={{ width: showLabel ? undefined : px, minWidth: px }}
      role={useImage ? undefined : "img"}
      aria-label={ariaOrientation ? `Rune ${runeName}, ${ariaOrientation}` : `Rune ${runeName}`}
    >
      <span className="inline-flex items-center justify-center" style={{ width: px, height: px }}>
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
