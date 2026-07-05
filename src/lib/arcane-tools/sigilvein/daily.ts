import { castDailySeeded } from "@/lib/arcane-tools/sigilvein/casting";
import { buildSigilveinReadingPayload, localDateKey } from "@/lib/arcane-tools/sigilvein/reading";
import type { SigilveinDisplayMode, SigilveinReadingPayload, SigilveinShadowMode } from "@/lib/arcane-tools/sigilvein/types";

export const DAILY_GLYPH_SPREADS = ["single-glyph", "underworld-thread"] as const;

export type DailyGlyphSpreadSlug = (typeof DAILY_GLYPH_SPREADS)[number];

export function buildDailyGlyphReading(input: {
  userKey: string;
  spreadSlug: DailyGlyphSpreadSlug;
  shadowMode?: SigilveinShadowMode;
  displayMode?: SigilveinDisplayMode;
  localDate?: string;
}): SigilveinReadingPayload {
  const localDate = input.localDate ?? localDateKey();
  const shadowMode = input.shadowMode ?? "standard";
  const displayMode = input.displayMode ?? "terminal";
  const castRunes = castDailySeeded(input.spreadSlug, input.userKey, localDate, shadowMode);
  return buildSigilveinReadingPayload({
    spreadSlug: input.spreadSlug,
    castMode: "daily_seeded",
    shadowMode,
    displayMode,
    castRunes,
    intention: `Daily Glyph — ${localDate}`,
  });
}

export function dailyGlyphPreviewRune(reading: SigilveinReadingPayload) {
  return reading.castRunes[0] ?? null;
}
