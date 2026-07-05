"use client";

import { useState } from "react";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinRune } from "@/lib/arcane-tools/sigilvein/types";

export function SigilveinRuneDetailPreview({ rune }: { rune: SigilveinRune }) {
  const [showFull, setShowFull] = useState(false);
  const settings = loadSigilveinSettings();

  return (
    <div>
      <SigilveinRuneIcon
        runeSlug={rune.slug}
        glyph={rune.unicodeGlyph}
        runeName={rune.runeName}
        size={256}
        variant="detail"
        forceFallback={settings.forceGlyphFallback}
      />
      <button
        type="button"
        className="mt-3 text-xs text-primary hover:underline"
        onClick={() => setShowFull((v) => !v)}
      >
        {showFull ? "Hide full glyph" : "View full glyph (512)"}
      </button>
      {showFull ? (
        <div className="mt-4">
          <SigilveinRuneIcon
            runeSlug={rune.slug}
            glyph={rune.unicodeGlyph}
            runeName={rune.runeName}
            size={512}
            forceFallback={settings.forceGlyphFallback}
            priority
          />
        </div>
      ) : null}
    </div>
  );
}
