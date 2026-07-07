export function rollD6(): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return (arr[0]! % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

export function roll3d6(): number[] {
  return [rollD6(), rollD6(), rollD6()];
}

export function sumDice(dice: number[]): number {
  return dice.reduce((acc, n) => acc + n, 0);
}

export function isTriple(dice: number[]): boolean {
  return dice.length === 3 && dice[0] === dice[1] && dice[1] === dice[2];
}

export function isStraight(dice: number[]): boolean {
  const sorted = [...dice].sort((a, b) => a - b);
  const key = sorted.join(",");
  return key === "1,2,3" || key === "4,5,6";
}

export function hasDoubles(dice: number[]): boolean {
  const counts = new Map<number, number>();
  for (const d of dice) counts.set(d, (counts.get(d) ?? 0) + 1);
  return [...counts.values()].some((c) => c >= 2);
}

export function formatDice(dice: number[]): string {
  return dice.join(" · ");
}

export function seededRoll3d6(seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const next = () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    return (h >>> 0) / 4294967296;
  };
  return [Math.floor(next() * 6) + 1, Math.floor(next() * 6) + 1, Math.floor(next() * 6) + 1];
}
