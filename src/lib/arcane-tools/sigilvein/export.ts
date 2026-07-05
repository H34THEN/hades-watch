import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import { generateReadingSummary } from "@/lib/arcane-tools/sigilvein/summary";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_DISCLAIMER, SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";

export function exportReadingMarkdown(reading: SigilveinReadingPayload, notes?: string): string {
  const lines: string[] = [];
  lines.push("# SIGILVEIN Reading");
  lines.push("");
  lines.push(`**Spread:** ${reading.spreadTitle}`);
  lines.push(`**Date:** ${new Date(reading.generatedAt).toLocaleString()}`);
  if (reading.question) lines.push(`**Question / Intention:** ${reading.question}`);
  lines.push(`**Cast Mode:** ${reading.castMode}`);
  lines.push(`**Shadow Signals:** ${reading.shadowMode}`);
  lines.push("");
  lines.push(`> ${SIGILVEIN_MOTTO}`);
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(reading.summary ?? generateReadingSummary(reading));
  lines.push("");
  lines.push("## Cast");
  lines.push("");

  reading.castRunes.forEach((cast, i) => {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    if (!rune) return;
    const meaning = cast.orientation === "shadow" ? rune.shadowMeaning : rune.uprightMeaning;
    lines.push(`### ${i + 1}. ${cast.positionLabel}`);
    lines.push("");
    lines.push(`**Rune:** ${rune.unicodeGlyph} ${rune.runeName}`);
    lines.push(`**SIGILVEIN Title:** ${rune.hadesWatchTitle}`);
    lines.push(`**Orientation:** ${orientationLabel(cast.orientation)}`);
    lines.push(`**Core Keywords:** ${rune.coreKeywords.join(", ")}`);
    lines.push("");
    lines.push(`**Position Meaning:** ${cast.positionMeaning}`);
    lines.push("");
    lines.push(`**Glyph Translation:** ${meaning}`);
    lines.push("");
    lines.push(`**Hades Watch Signal:** ${rune.hadesWatchSignal}`);
    lines.push("");
    lines.push(`**Vein Question:** ${rune.reflectionPrompt}`);
    lines.push("");
  });

  if (notes?.trim()) {
    lines.push("## Journal Notes");
    lines.push("");
    lines.push(notes.trim());
    lines.push("");
  }

  lines.push("---");
  lines.push(SIGILVEIN_DISCLAIMER);
  return lines.join("\n");
}

export { generateReadingSummary as buildSigilveinSummary };
