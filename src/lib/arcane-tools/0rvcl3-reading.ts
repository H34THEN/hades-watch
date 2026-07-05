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

export type ResolvedReversalMode = "off" | "on";

export function cryptoRandomBoolean(): boolean {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return (arr[0] & 1) === 1;
  }
  return Math.random() < 0.5;
}

function randomInt(max: number): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function resolveReversalMode(
  reversalMode: OracleReversalMode,
  userDefault: OracleReversalMode = "optional",
): ResolvedReversalMode {
  if (reversalMode === "off") return "off";
  if (reversalMode === "on") return "on";
  if (userDefault === "off") return "off";
  return "on";
}

export function getRandomOrientation(resolvedMode: ResolvedReversalMode): "upright" | "reversed" {
  if (resolvedMode === "off") return "upright";
  return cryptoRandomBoolean() ? "reversed" : "upright";
}

export function shuffleDeck<T>(items: T[]): T[] {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** @deprecated Use getRandomOrientation(resolveReversalMode(...)) */
export function shouldReverseCard(reversalMode: OracleReversalMode): boolean {
  return getRandomOrientation(resolveReversalMode(reversalMode)) === "reversed";
}

export function normalizeDrawnCard(card: DrawnOracleCard): DrawnOracleCard {
  const orientation = card.orientation ?? (card.reversed ? "reversed" : "upright");
  return {
    ...card,
    positionSlug: card.positionSlug ?? card.positionId,
    orientation,
    reversed: orientation === "reversed",
  };
}

export function normalizeReadingCards(cards: DrawnOracleCard[]): DrawnOracleCard[] {
  return cards.map(normalizeDrawnCard);
}

export function countOrientations(cards: DrawnOracleCard[]): { upright: number; reversed: number } {
  const normalized = normalizeReadingCards(cards);
  let reversed = 0;
  for (const c of normalized) {
    if (c.orientation === "reversed") reversed += 1;
  }
  return { upright: normalized.length - reversed, reversed };
}

export function drawSpread(
  spread: OracleSpreadDefinition,
  options: {
    reversalMode: OracleReversalMode;
    reversalDefault?: OracleReversalMode;
    deck?: OracleDeckCard[];
  },
): DrawnOracleCard[] {
  const source = options.deck ?? ORVCL3_CARDS;
  const shuffled = shuffleDeck(source);
  if (shuffled.length < spread.cardCount) {
    throw new Error("Deck too small for spread");
  }

  const resolved = resolveReversalMode(options.reversalMode, options.reversalDefault);
  const drawnAt = new Date().toISOString();

  return spread.positions.map((position, index) => {
    const orientation = getRandomOrientation(resolved);
    return {
      cardSlug: shuffled[index]!.slug,
      positionId: position.id,
      positionSlug: position.id,
      positionTitle: position.title,
      positionDescription: position.description,
      orientation,
      reversed: orientation === "reversed",
      drawnAt,
    };
  });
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
    cards: normalizeReadingCards(input.cards),
    generatedAt: new Date().toISOString(),
  };
}

export function formatReadingSummary(reading: OracleReadingPayload): string {
  const lines = [
    "0RVCL3 SIGNAL RETURNED",
    spreadLabel(reading.spreadTitle),
    reading.question ? `Question: ${reading.question}` : null,
    ...normalizeReadingCards(reading.cards).map(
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

export function reversalModeLabel(mode: OracleReversalMode): string {
  if (mode === "off") return "No Reversals";
  if (mode === "on") return "Random Reversals";
  return "Use Default";
}

/** Dev-only sanity check — not used in production UI */
export function validateDrawSpreadLogic(samples = 200): {
  offAllUpright: boolean;
  onMixedPossible: boolean;
  optionalMixedPossible: boolean;
  noDuplicateSlugs: boolean;
} {
  const spread = ORVCL3_SPREAD_BY_SLUG["three-signal"];
  if (!spread) throw new Error("Missing spread");

  let offReversed = 0;
  let onAllReversed = true;
  let onAllUpright = true;
  let optionalAllReversed = true;
  let optionalAllUpright = true;
  let noDuplicateSlugs = true;

  for (let i = 0; i < samples; i++) {
    const offCards = drawSpread(spread, { reversalMode: "off" });
    offReversed += offCards.filter((c) => c.reversed).length;

    const onCards = drawSpread(spread, { reversalMode: "on" });
    const onRev = onCards.filter((c) => c.reversed).length;
    if (onRev < onCards.length) onAllReversed = false;
    if (onRev > 0) onAllUpright = false;

    const optCards = drawSpread(spread, { reversalMode: "optional", reversalDefault: "optional" });
    const optRev = optCards.filter((c) => c.reversed).length;
    if (optRev < optCards.length) optionalAllReversed = false;
    if (optRev > 0) optionalAllUpright = false;

    const slugs = new Set(onCards.map((c) => c.cardSlug));
    if (slugs.size !== onCards.length) noDuplicateSlugs = false;
  }

  return {
    offAllUpright: offReversed === 0,
    onMixedPossible: !onAllReversed && !onAllUpright,
    optionalMixedPossible: !optionalAllReversed && !optionalAllUpright,
    noDuplicateSlugs,
  };
}
