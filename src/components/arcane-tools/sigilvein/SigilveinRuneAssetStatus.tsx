"use client";

import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { hasSigilveinRuneImage } from "@/lib/arcane-tools/sigilvein/assets";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";

export function SigilveinRuneAssetStatus({ slug }: { slug: string }) {
  const rune = SIGILVEIN_RUNE_BY_SLUG[slug];
  const loaded = hasSigilveinRuneImage(slug);

  return (
    <p className="mt-4 text-sm">
      <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Asset</span>
      <br />
      {loaded ? (
        <span className={sigilStyles.assetStatusOk}>
          Custom EVA-theme image loaded ({rune?.runeName ?? slug})
        </span>
      ) : (
        <span className={sigilStyles.assetStatusFallback}>Fallback Unicode glyph active</span>
      )}
    </p>
  );
}
