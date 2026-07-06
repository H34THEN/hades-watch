"use client";

import { cn } from "@/lib/utils";
import { resolveCastingBackground } from "@/lib/arcane-tools/sigilvein/backgrounds";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";

export function SigilveinCastingSurface({
  backgroundSlug,
  customBackgroundUrl,
  customBackgroundDataUrl,
  dimBackground = true,
  className,
  children,
}: {
  backgroundSlug: string;
  customBackgroundUrl?: string;
  customBackgroundDataUrl?: string;
  dimBackground?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const bg = resolveCastingBackground(backgroundSlug, customBackgroundUrl, customBackgroundDataUrl);
  const isImageBg = (bg.type === "user-upload" || bg.type === "asset") && bg.imageUrl;

  return (
    <div className={cn(sigilStyles.castingSurface, className)} aria-label="Casting surface">
      <div className={sigilStyles.castingSurfaceInner}>
        <div
          className={cn(sigilStyles.surfaceBg, bg.overlayClass)}
          style={{
            backgroundColor: bg.color,
            backgroundImage: isImageBg ? `url(${bg.imageUrl})` : undefined,
          }}
        />
        {dimBackground ? <div className={sigilStyles.surfaceDim} aria-hidden /> : null}
        <div className={sigilStyles.surfaceScrim} aria-hidden />
        <div className={sigilStyles.runeLayer}>{children}</div>
      </div>
    </div>
  );
}
