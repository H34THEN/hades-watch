import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import type {
  SigilveinCastMode,
  SigilveinCastRune,
  SigilveinRune,
  SigilveinRuneOrientation,
  SigilveinShadowMode,
  SigilveinSpread,
} from "@/lib/arcane-tools/sigilvein/types";

export const SHADOW_PROBABILITY: Record<SigilveinShadowMode, number> = {
  off: 0,
  gentle: 0.2,
  standard: 0.35,
  "deep-shadow": 0.5,
};

export function cryptoRandomBoolean(): boolean {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return (arr[0]! & 1) === 1;
  }
  return Math.random() < 0.5;
}

function randomInt(max: number): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0]! % max;
  }
  return Math.floor(Math.random() * max);
}

export function shuffleRunes(runes: SigilveinRune[] = SIGILVEIN_RUNES): SigilveinRune[] {
  const deck = [...runes];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

export function resolveShadowMode(shadowMode: SigilveinShadowMode): number {
  return SHADOW_PROBABILITY[shadowMode] ?? 0.35;
}

export function getRandomOrientation(shadowMode: SigilveinShadowMode): SigilveinRuneOrientation {
  return getOrientationForShadow(shadowMode);
}

export function getOrientationForShadow(shadowMode: SigilveinShadowMode): SigilveinRuneOrientation {
  const prob = resolveShadowMode(shadowMode);
  if (prob <= 0) return "upright";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const threshold = Math.floor(prob * 0xffffffff);
    return arr[0]! <= threshold ? "shadow" : "upright";
  }
  return Math.random() < prob ? "shadow" : "upright";
}

export function normalizeCastRune(rune: SigilveinCastRune): SigilveinCastRune {
  const orientation = rune.orientation ?? "upright";
  return { ...rune, orientation };
}

export function normalizeCastRunes(runes: SigilveinCastRune[]): SigilveinCastRune[] {
  return runes.map(normalizeCastRune);
}

export function countOrientations(runes: SigilveinCastRune[]): { upright: number; shadow: number } {
  let shadow = 0;
  for (const r of normalizeCastRunes(runes)) {
    if (r.orientation === "shadow") shadow += 1;
  }
  return { upright: runes.length - shadow, shadow };
}

export function getDailySeed(userId: string, localDate: string, spreadSlug: string): string {
  return `${userId}:${localDate}:sigilvein:${spreadSlug}`;
}

function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    return (h >>> 0) / 4294967296;
  };
}

export function castRunes(
  spread: SigilveinSpread,
  options: {
    shadowMode: SigilveinShadowMode;
    castMode?: SigilveinCastMode;
    seed?: string;
    manualSelections?: { runeSlug: string; orientation: SigilveinRuneOrientation }[];
  },
): SigilveinCastRune[] {
  const drawnAt = new Date().toISOString();

  if (options.manualSelections?.length) {
    return spread.positions.map((pos, i) => {
      const sel = options.manualSelections![i]!;
      return {
        runeSlug: sel.runeSlug,
        positionId: pos.id,
        positionLabel: pos.label,
        positionMeaning: pos.meaning,
        order: pos.order,
        orientation: sel.orientation,
        drawnAt,
      };
    });
  }

  let deck: SigilveinRune[];
  if (options.seed) {
    const rand = seededRandom(options.seed);
    deck = [...SIGILVEIN_RUNES].sort(() => rand() - 0.5);
    return spread.positions.map((pos, index) => {
      const prob = resolveShadowMode(options.shadowMode);
      const orientation: SigilveinRuneOrientation =
        prob <= 0 ? "upright" : rand() < prob ? "shadow" : "upright";
      return {
        runeSlug: deck[index]!.slug,
        positionId: pos.id,
        positionLabel: pos.label,
        positionMeaning: pos.meaning,
        order: pos.order,
        orientation,
        drawnAt,
      };
    });
  }

  deck = shuffleRunes();

  if (deck.length < spread.runeCount) {
    throw new Error("Rune deck too small for spread");
  }

  return spread.positions.map((pos, index) => ({
    runeSlug: deck[index]!.slug,
    positionId: pos.id,
    positionLabel: pos.label,
    positionMeaning: pos.meaning,
    order: pos.order,
    orientation: getOrientationForShadow(options.shadowMode),
    drawnAt,
  }));
}

export function castDailySeeded(
  spreadSlug: string,
  userId: string,
  localDate: string,
  shadowMode: SigilveinShadowMode,
): SigilveinCastRune[] {
  const spread = SIGILVEIN_SPREAD_BY_SLUG[spreadSlug];
  if (!spread) throw new Error("Unknown spread");
  const seed = getDailySeed(userId, localDate, spreadSlug);
  return castRunes(spread, { shadowMode, castMode: "daily_seeded", seed });
}

export function castManualRunes(
  spread: SigilveinSpread,
  selections: { runeSlug: string; orientation: SigilveinRuneOrientation }[],
): SigilveinCastRune[] {
  const slugs = new Set<string>();
  for (const s of selections) {
    if (slugs.has(s.runeSlug)) throw new Error("Duplicate rune in manual cast");
    slugs.add(s.runeSlug);
  }
  return castRunes(spread, { shadowMode: "off", manualSelections: selections });
}

export function shadowModeLabel(mode: SigilveinShadowMode): string {
  const map: Record<SigilveinShadowMode, string> = {
    off: "No Shadow Signals",
    gentle: "Gentle",
    standard: "Standard",
    "deep-shadow": "Deep Shadow",
  };
  return map[mode];
}

export function orientationLabel(o: SigilveinRuneOrientation): string {
  return o === "shadow" ? "Shadow Signal" : "Clear Signal";
}
