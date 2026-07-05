import { ORVCL3_CARDS } from "@/lib/arcane-tools/0rvcl3-deck.generated";

export const ORVCL3_DECK_SOURCE_MD = "docs/arcane-tools/0RVCL3_TAROT_DECK.md";
export const ORVCL3_DECK_GENERATED_TS = "src/lib/arcane-tools/0rvcl3-deck.generated.ts";

export function getOrvcl3DeckStatus() {
  const major = ORVCL3_CARDS.filter((c) => c.arcana === "major").length;
  const wands = ORVCL3_CARDS.filter((c) => c.suit === "wands").length;
  const cups = ORVCL3_CARDS.filter((c) => c.suit === "cups").length;
  const swords = ORVCL3_CARDS.filter((c) => c.suit === "swords").length;
  const pentacles = ORVCL3_CARDS.filter((c) => c.suit === "pentacles").length;

  return {
    total: ORVCL3_CARDS.length,
    major,
    wands,
    cups,
    swords,
    pentacles,
    sourceMd: ORVCL3_DECK_SOURCE_MD,
    generatedTs: ORVCL3_DECK_GENERATED_TS,
    valid: ORVCL3_CARDS.length === 78 && major === 22 && wands === 14 && cups === 14 && swords === 14 && pentacles === 14,
  };
}
