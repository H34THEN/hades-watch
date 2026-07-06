import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import { countOrientations } from "@/lib/arcane-tools/sigilvein/casting";
import { buildPositionHighlightLine } from "@/lib/arcane-tools/sigilvein/position-interpretation";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";

export function generateReadingSummary(reading: SigilveinReadingPayload): string {
  const themes = new Set<string>();
  const aetts = new Map<string, number>();

  for (const cast of reading.castRunes) {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    if (!rune) continue;
    rune.coreKeywords.slice(0, 2).forEach((k) => themes.add(k));
    aetts.set(rune.aett, (aetts.get(rune.aett) ?? 0) + 1);
  }

  const themeList = [...themes].slice(0, 5).join(", ") || "reflection";
  const { shadow } = countOrientations(reading.castRunes);
  const spread = SIGILVEIN_SPREAD_BY_SLUG[reading.spreadSlug];

  const aettSummary =
    aetts.size > 0
      ? [...aetts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map(([a, n]) => `${a} (${n})`)
          .join(", ")
      : null;

  const positionHighlights = reading.castRunes
    .slice(0, 4)
    .map((cast) =>
      buildPositionHighlightLine({
        spreadSlug: reading.spreadSlug,
        runeSlug: cast.runeSlug,
        orientation: cast.orientation ?? "upright",
        positionLabel: cast.positionLabel,
        positionMeaning: cast.positionMeaning,
      }),
    )
    .filter(Boolean);

  const parts = [
    `This cast gathers around ${themeList}.`,
    aettSummary ? `Aett emphasis may include ${aettSummary}.` : null,
    spread?.purpose ? `Spread purpose: ${spread.purpose}` : null,
    positionHighlights.length
      ? `Position lenses: ${positionHighlights.join(" ")}`
      : null,
    shadow > 0
      ? `${shadow} Shadow Signal${shadow === 1 ? "" : "s"} suggest the reading may point toward blockage or hidden process rather than failure — not a curse, only a quieter layer beneath the clear signal.`
      : null,
    shadow > 0
      ? "The next useful question may be where protection becomes movement instead of freeze."
      : "Your agency remains central; take what is useful and leave what is not.",
    reading.question
      ? "Your stated question or intention was held in view; interpret with your own context."
      : null,
    "This is only a symbolic reading; the glyphs do not decide for you.",
  ].filter(Boolean);

  return parts.join(" ");
}
