"use client";

import { useState } from "react";
import Image from "next/image";
import { runeAssetPath, sizeToPixels } from "@/lib/arcane-tools/sigilvein/assets";
import type { SigilveinRuneOrientation } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";
import styles from "@/components/arcane-tools/oracle.module.css";

export type SigilveinRuneIconProps = {
  runeSlug: string;
  glyph: string;
  runeName: string;
  size?: 48 | 96 | 144 | 256 | 512;
  showFallbackFrame?: boolean;
  orientation?: SigilveinRuneOrientation;
  className?: string;
};

export function SigilveinRuneIcon({
  runeSlug,
  glyph,
  runeName,
  size = 96,
  showFallbackFrame = true,
  orientation,
  className,
}: SigilveinRuneIconProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const px = sizeToPixels(size);
  const alt = `Rune ${runeName}, SIGILVEIN glyph icon`;
  const src = runeAssetPath(runeSlug);
  const ariaOrientation =
    orientation === "shadow" ? "Shadow Signal" : orientation === "upright" ? "Clear Signal" : undefined;

  const frameClass = cn(
    "inline-flex items-center justify-center shrink-0",
    showFallbackFrame && styles.runeGlyphFrame,
    orientation === "shadow" && styles.runeShadowBadge,
    className,
  );

  if (!imageFailed) {
    return (
      <span
        className={frameClass}
        style={{ width: px, height: px }}
        aria-label={ariaOrientation ? `Rune ${runeName}, ${ariaOrientation}` : undefined}
      >
        <Image
          src={src}
          alt={alt}
          width={px}
          height={px}
          className="object-contain w-full h-full"
          onError={() => setImageFailed(true)}
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={frameClass}
      style={{ width: px, height: px }}
      role="img"
      aria-label={ariaOrientation ? `Rune ${runeName}, ${ariaOrientation}` : `Rune ${runeName}`}
    >
      <span
        className="font-serif leading-none select-none"
        style={{ fontSize: Math.round(px * 0.55) }}
        aria-hidden={!!ariaOrientation}
      >
        {glyph}
      </span>
    </span>
  );
}
