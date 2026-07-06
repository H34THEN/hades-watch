import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import type { SigilveinCastRune, SigilveinRuneOrientation } from "@/lib/arcane-tools/sigilvein/types";

export type PositionInterpretationInput = {
  spreadSlug: string;
  runeSlug: string;
  orientation: SigilveinRuneOrientation;
  positionLabel: string;
  positionMeaning: string;
  plainLanguage?: boolean;
};

function soften(text: string): string {
  return text
    .replace(/\bmay suggest\b/gi, "might relate to")
    .replace(/\bmay reflect\b/gi, "could reflect")
    .replace(/\bmay ask\b/gi, "might ask")
    .replace(/\bmay point\b/gi, "could point toward");
}

function positionQuestionPhrase(positionMeaning: string): string {
  return positionMeaning.replace(/\?$/, "").trim();
}

/** Position-aware glyph translation — reflective, non-deterministic. */
export function buildPositionGlyphTranslation(input: PositionInterpretationInput): string {
  const rune = SIGILVEIN_RUNE_BY_SLUG[input.runeSlug];
  if (!rune) return "";

  const spread = SIGILVEIN_SPREAD_BY_SLUG[input.spreadSlug];
  const isShadow = input.orientation === "shadow";
  const base = isShadow ? rune.shadowMeaning : rune.uprightMeaning;
  const keywords = (isShadow ? rune.shadowKeywords : rune.uprightKeywords).slice(0, 3);
  const keywordPhrase = keywords.length ? keywords.join(", ") : rune.coreKeywords.slice(0, 2).join(", ");
  const spreadTitle = spread?.title ?? "this pattern";
  const positionAsk = positionQuestionPhrase(input.positionMeaning);

  const orientLead = isShadow
    ? `${rune.runeName} in shadow at ${input.positionLabel} may suggest`
    : `${rune.runeName} at ${input.positionLabel} may suggest`;

  const seatLine = `Held in the ${spreadTitle} seat "${input.positionLabel}" — ${positionAsk} — ${base}`;

  const weaveLine = `Themes such as ${keywordPhrase} may be especially worth tracing here through ${rune.hadesWatchTitle}, without treating the glyph as a command or fixed fate.`;

  const spreadNote = spread?.safetyNote
    ? `Spread note: ${spread.safetyNote}`
    : "Your agency remains central; take what is useful and leave what is not.";

  const text = `${orientLead} a reading tuned to this position. ${seatLine} ${weaveLine} ${spreadNote}`;
  return input.plainLanguage ? soften(text) : text;
}

/** Short position + rune lens for summaries and compact UI. */
export function buildPositionHighlightLine(input: PositionInterpretationInput): string {
  const rune = SIGILVEIN_RUNE_BY_SLUG[input.runeSlug];
  if (!rune) return "";

  const isShadow = input.orientation === "shadow";
  const kw = (isShadow ? rune.shadowKeywords : rune.uprightKeywords)[0] ?? rune.coreKeywords[0];
  const orient = isShadow ? "shadow signal" : "clear signal";

  return `${rune.runeName} (${orient}) at ${input.positionLabel} may echo ${kw} while asking: ${positionQuestionPhrase(input.positionMeaning).toLowerCase()}.`;
}

export function buildPositionVeinQuestion(
  cast: Pick<SigilveinCastRune, "runeSlug" | "positionLabel" | "positionMeaning">,
): string {
  const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
  if (!rune) return "";

  return `At ${cast.positionLabel} (${cast.positionMeaning}) — ${rune.reflectionPrompt}`;
}

export function buildPositionInterpretationsForReading(
  spreadSlug: string,
  castRunes: SigilveinCastRune[],
  plainLanguage = false,
): Map<string, string> {
  const map = new Map<string, string>();
  for (const cast of castRunes) {
    const key = `${cast.positionId}-${cast.runeSlug}`;
    map.set(
      key,
      buildPositionGlyphTranslation({
        spreadSlug,
        runeSlug: cast.runeSlug,
        orientation: cast.orientation ?? "upright",
        positionLabel: cast.positionLabel,
        positionMeaning: cast.positionMeaning,
        plainLanguage,
      }),
    );
  }
  return map;
}
