import type { SigilveinCastRune, SigilveinSpread, SigilveinSpreadPosition } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";

export type SigilveinLayoutPoint = {
  x: number;
  y: number;
  rotation?: number;
};

export type SigilveinScatteredRunePlacement = {
  runeSlug: string;
  positionId?: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
};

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

export function getDefaultLayoutForRuneCount(runeCount: number): SigilveinLayoutPoint[] {
  switch (runeCount) {
    case 1:
      return [{ x: 50, y: 50 }];
    case 3:
      return [
        { x: 25, y: 55 },
        { x: 50, y: 38 },
        { x: 75, y: 55 },
      ];
    case 4:
      return [
        { x: 50, y: 28 },
        { x: 28, y: 58 },
        { x: 72, y: 58 },
        { x: 50, y: 78 },
      ];
    case 5:
      return [
        { x: 50, y: 22 },
        { x: 22, y: 50 },
        { x: 50, y: 50 },
        { x: 78, y: 50 },
        { x: 50, y: 78 },
      ];
    case 6:
      return [
        { x: 28, y: 32 },
        { x: 50, y: 32 },
        { x: 72, y: 32 },
        { x: 28, y: 68 },
        { x: 50, y: 68 },
        { x: 72, y: 68 },
      ];
    case 9:
      return [
        { x: 22, y: 25 },
        { x: 50, y: 25 },
        { x: 78, y: 25 },
        { x: 22, y: 50 },
        { x: 50, y: 50 },
        { x: 78, y: 50 },
        { x: 22, y: 75 },
        { x: 50, y: 75 },
        { x: 78, y: 75 },
      ];
    default: {
      const cols = Math.ceil(Math.sqrt(runeCount));
      const points: SigilveinLayoutPoint[] = [];
      for (let i = 0; i < runeCount; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const rows = Math.ceil(runeCount / cols);
        points.push({
          x: ((col + 0.5) / cols) * 80 + 10,
          y: ((row + 0.5) / rows) * 70 + 15,
        });
      }
      return points;
    }
  }
}

export function getSpreadLayout(
  spreadSlug: string,
  runeCount?: number,
): SigilveinLayoutPoint[] {
  const spread = SIGILVEIN_SPREAD_BY_SLUG[spreadSlug];
  if (!spread) return getDefaultLayoutForRuneCount(runeCount ?? 1);

  const count = runeCount ?? spread.runeCount;
  const defaults = getDefaultLayoutForRuneCount(count);
  const sorted = [...spread.positions].sort((a, b) => a.order - b.order);

  return sorted.map((pos, i) => {
    if (pos.uiPlacement) {
      return { x: pos.uiPlacement.x, y: pos.uiPlacement.y, rotation: pos.uiPlacement.rotation ?? 0 };
    }
    return defaults[i] ?? { x: 50, y: 50 };
  });
}

export function enrichSpreadPositions(spread: SigilveinSpread): SigilveinSpreadPosition[] {
  const layout = getSpreadLayout(spread.slug, spread.runeCount);
  const sorted = [...spread.positions].sort((a, b) => a.order - b.order);
  return sorted.map((pos, i) => ({
    ...pos,
    uiPlacement: pos.uiPlacement ?? {
      x: layout[i]!.x,
      y: layout[i]!.y,
      rotation: 0,
    },
  }));
}

export function getScatterPlacements(
  castRunes: SigilveinCastRune[],
  seed = "sigilvein-scatter",
): SigilveinScatteredRunePlacement[] {
  const rand = seededRandom(seed);
  const margin = 12;
  const used: { x: number; y: number }[] = [];

  return castRunes.map((cast, index) => {
    let x = margin + rand() * (100 - margin * 2);
    let y = margin + rand() * (100 - margin * 2);
    let attempts = 0;
    while (attempts < 12) {
      const tooClose = used.some((u) => Math.hypot(u.x - x, u.y - y) < 14);
      if (!tooClose) break;
      x = margin + rand() * (100 - margin * 2);
      y = margin + rand() * (100 - margin * 2);
      attempts++;
    }
    used.push({ x, y });
    return {
      runeSlug: cast.runeSlug,
      positionId: cast.positionId,
      x,
      y,
      rotation: (rand() - 0.5) * 36,
      scale: 0.92 + rand() * 0.16,
      zIndex: index + 1,
    };
  });
}

export function getSortedPlacements(
  spreadSlug: string,
  castRunes: SigilveinCastRune[],
): (SigilveinScatteredRunePlacement & { label: string })[] {
  const layout = getSpreadLayout(spreadSlug, castRunes.length);
  const sorted = [...castRunes].sort((a, b) => a.order - b.order);
  return sorted.map((cast, i) => ({
    runeSlug: cast.runeSlug,
    positionId: cast.positionId,
    x: layout[i]?.x ?? 50,
    y: layout[i]?.y ?? 50,
    rotation: 0,
    scale: 1,
    zIndex: i + 1,
    label: cast.positionLabel,
  }));
}
