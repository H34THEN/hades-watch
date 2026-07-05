import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { countOrientations } from "@/lib/arcane-tools/sigilvein/casting";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";

export function generateReadingSummary(reading: SigilveinReadingPayload): string {
  const themes = new Set<string>();
  for (const cast of reading.castRunes) {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    if (rune) rune.coreKeywords.slice(0, 2).forEach((k) => themes.add(k));
  }
  const themeList = [...themes].slice(0, 5).join(", ") || "reflection";
  const { shadow } = countOrientations(reading.castRunes);

  const highlights = reading.castRunes.slice(0, 3).map((cast) => {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    if (!rune) return null;
    return `${rune.runeName} in ${cast.positionLabel} may point toward ${cast.orientation === "shadow" ? "shadow" : "clear"} signal around ${rune.coreKeywords[0] ?? "reflection"}`;
  }).filter(Boolean);

  const parts = [
    `This cast may be read as a pattern around ${themeList}.`,
    highlights.length ? `${highlights.join("; ")}.` : null,
    shadow > 0
      ? `${shadow} shadow signal${shadow === 1 ? "" : "s"} may invite gentler attention to blockage or hidden process — not a curse, only a quieter layer beneath the clear signal.`
      : null,
    reading.question
      ? `Your stated question or intention was held in view; interpret with your own context.`
      : null,
    "This is only a symbolic reading; your agency remains central.",
  ].filter(Boolean);

  return parts.join(" ");
}
