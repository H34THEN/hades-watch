import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";

export const CIRCE_ECHO_DRAFT_KEY = "sigilvein-circe-echo-v1";

export function buildCirceEchoNote(
  reading: SigilveinReadingPayload,
  journalNotes?: string | null,
): string {
  const glyphLines = reading.castRunes.map((cast) => {
    const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
    const name = rune?.runeName ?? cast.runeSlug;
    return `${name} (${orientationLabel(cast.orientation)})`;
  });

  const mainPrompt =
    reading.castRunes
      .map((c) => SIGILVEIN_RUNE_BY_SLUG[c.runeSlug]?.reflectionPrompt)
      .filter(Boolean)[0] ?? "";

  const parts = [
    "SIGILVEIN Echo",
    "",
    `Spread: ${reading.spreadTitle}`,
    reading.question ? `Question: ${reading.question}` : null,
    reading.intention ? `Intention: ${reading.intention}` : null,
    `Glyphs: ${glyphLines.join(", ")}`,
    "",
    "Vein Question:",
    mainPrompt,
    "",
    journalNotes?.trim() ? `Note:\n${journalNotes.trim()}` : "Note:",
    "",
    "— Symbolic reflection only. I remain the final interpreter.",
  ].filter((p) => p !== null);

  return parts.join("\n");
}

export function circeEchoJournalUrl(): string {
  return "/arcane-tools/circe/journal/new?source=sigilvein";
}
