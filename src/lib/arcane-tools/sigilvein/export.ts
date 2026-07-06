import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import { getSigilveinRuneImagePath } from "@/lib/arcane-tools/sigilvein/assets";
import { buildPositionGlyphTranslation, buildPositionVeinQuestion } from "@/lib/arcane-tools/sigilvein/position-interpretation";
import { generateReadingSummary } from "@/lib/arcane-tools/sigilvein/summary";
import { SIGILVEIN_DEFAULT_THEME_SLUG } from "@/lib/arcane-tools/sigilvein/themes";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_DISCLAIMER, SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";

export type SigilveinExportOptions = {
  includeJournalNotes?: boolean;
  includeTags?: boolean;
  includeCulturalNotes?: boolean;
  includeImageReferences?: boolean;
  journalNotes?: string | null;
  tags?: string[];
};

export function exportReadingMarkdown(
  reading: SigilveinReadingPayload,
  options: SigilveinExportOptions = {},
): string {
  const lines: string[] = [];
  lines.push("# SIGILVEIN Reading");
  lines.push("");
  lines.push(`**Spread:** ${reading.spreadTitle}`);
  lines.push(`**Date:** ${new Date(reading.generatedAt).toLocaleString()}`);
  if (reading.question) lines.push(`**Question:** ${reading.question}`);
  if (reading.intention) lines.push(`**Intention:** ${reading.intention}`);
  lines.push(`**Cast Mode:** ${reading.castMode}`);
  lines.push(`**Shadow Signals:** ${reading.shadowMode}`);
  lines.push("");
  lines.push(`> ${SIGILVEIN_MOTTO}`);
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(reading.summary ?? generateReadingSummary(reading));
  lines.push("");

  if (options.includeTags && options.tags?.length) {
    lines.push("## Tags");
    lines.push("");
    lines.push(options.tags.map((t) => `\`${t}\``).join(" "));
    lines.push("");
  }

  lines.push("## Cast");
  lines.push("");

  reading.castRunes.forEach((cast, i) => {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    if (!rune) return;
    const meaning = cast.orientation === "shadow" ? rune.shadowMeaning : rune.uprightMeaning;
    const keywords =
      cast.orientation === "shadow" ? rune.shadowKeywords : rune.uprightKeywords;
    const glyphTranslation = buildPositionGlyphTranslation({
      spreadSlug: reading.spreadSlug,
      runeSlug: cast.runeSlug,
      orientation: cast.orientation ?? "upright",
      positionLabel: cast.positionLabel,
      positionMeaning: cast.positionMeaning,
    });
    const veinQuestion = buildPositionVeinQuestion(cast);

    lines.push(`### ${i + 1}. ${cast.positionLabel}`);
    lines.push("");
    lines.push(`**Rune:** ${rune.unicodeGlyph} ${rune.runeName}`);
    lines.push(`**SIGILVEIN Title:** ${rune.hadesWatchTitle}`);
    lines.push(`**Orientation:** ${orientationLabel(cast.orientation)}`);
    lines.push(`**Keywords:** ${keywords.join(", ")}`);
    if (options.includeImageReferences) {
      const theme = reading.themeSlug ?? SIGILVEIN_DEFAULT_THEME_SLUG;
      const assetPath = getSigilveinRuneImagePath(rune.slug, undefined, theme);
      lines.push(`**Asset:** ${assetPath ?? `${theme}/${rune.slug}.png`}`);
    }
    lines.push("");
    lines.push(`**Position Meaning:** ${cast.positionMeaning}`);
    lines.push("");
    lines.push(`**Core Rune Meaning:** ${meaning}`);
    lines.push("");
    lines.push(`**Glyph Translation:** ${glyphTranslation}`);
    lines.push("");
    lines.push(`**Hades Watch Signal:** ${rune.hadesWatchSignal}`);
    lines.push("");
    lines.push(`**Vein Question:** ${veinQuestion}`);
    lines.push("");
    if (options.includeCulturalNotes && rune.culturalNote) {
      lines.push(`**Cultural / Safety Note:** ${rune.culturalNote}`);
      lines.push("");
    }
  });

  if (options.includeJournalNotes && options.journalNotes?.trim()) {
    lines.push("## Journal Notes");
    lines.push("");
    lines.push(options.journalNotes.trim());
    lines.push("");
  }

  lines.push("---");
  lines.push("SIGILVEIN is symbolic reflection, not a command or prediction.");
  lines.push("");
  lines.push(SIGILVEIN_DISCLAIMER);
  return lines.join("\n");
}

export { generateReadingSummary as buildSigilveinSummary };
