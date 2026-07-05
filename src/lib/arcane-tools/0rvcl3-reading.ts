import { ORVCL3_CARDS } from "@/lib/arcane-tools/0rvcl3-deck.generated";
import { ORVCL3_SPREAD_BY_SLUG } from "@/lib/arcane-tools/0rvcl3-spreads";
import type {
  DrawnOracleCard,
  OracleDeckCard,
  OracleReadingPayload,
  OracleReversalMode,
  OracleRenderMode,
  OracleSpreadDefinition,
} from "@/lib/arcane-tools/0rvcl3-types";

function randomInt(max: number): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function shuffleDeck<T>(items: T[]): T[] {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function shouldReverseCard(reversalMode: OracleReversalMode): boolean {
  if (reversalMode === "off") return false;
  return randomInt(2) === 0;
}

export function drawSpread(
  spread: OracleSpreadDefinition,
  options: {
    reversalMode: OracleReversalMode;
    deck?: OracleDeckCard[];
  },
): DrawnOracleCard[] {
  const source = options.deck ?? ORVCL3_CARDS;
  const shuffled = shuffleDeck(source);
  if (shuffled.length < spread.cardCount) {
    throw new Error("Deck too small for spread");
  }

  return spread.positions.map((position, index) => ({
    cardSlug: shuffled[index].slug,
    positionId: position.id,
    positionTitle: position.title,
    positionDescription: position.description,
    reversed: shouldReverseCard(options.reversalMode),
  }));
}

export function buildReadingPayload(input: {
  spreadSlug: string;
  question?: string;
  reversalMode: OracleReversalMode;
  renderMode: OracleRenderMode;
  cards: DrawnOracleCard[];
}): OracleReadingPayload {
  const spread = ORVCL3_SPREAD_BY_SLUG[input.spreadSlug];
  if (!spread) throw new Error("Unknown spread");

  return {
    deckSlug: "0rvcl3",
    spreadSlug: spread.slug,
    spreadTitle: spread.title,
    question: input.question?.trim() || undefined,
    reversalMode: input.reversalMode,
    renderMode: input.renderMode,
    cards: input.cards,
    generatedAt: new Date().toISOString(),
  };
}

export function formatReadingSummary(reading: OracleReadingPayload): string {
  const lines = [
    "0RVCL3 SIGNAL RETURNED",
    spreadLabel(reading.spreadTitle),
    reading.question ? `Question: ${reading.question}` : null,
    ...reading.cards.map(
      (c) => `${c.positionTitle}: ${c.cardSlug}${c.reversed ? " (reversed)" : ""}`,
    ),
  ].filter(Boolean);
  return lines.join("\n");
}

function spreadLabel(title: string): string {
  return `Spread: ${title}`;
}

export function getCardMeaning(card: OracleDeckCard, reversed: boolean): string {
  return reversed ? card.reversedMeaning : card.uprightMeaning;
}
