import type { XoshiroState } from "@/lib/xenobiology/generation/random/xoshiro128ss";
import { nextUint32 } from "@/lib/xenobiology/generation/random/xoshiro128ss";

export type WeightedOption<T extends string> = {
  id: T;
  weight: number;
};

/** Integer-weight selection without floating-point. Rejection sampling avoids modulo bias. */
export function weightedChoice<T extends string>(
  state: XoshiroState,
  options: WeightedOption<T>[],
): T {
  if (!options.length) {
    throw new Error("weightedChoice: empty options");
  }

  const total = options.reduce((sum, o) => sum + o.weight, 0);
  if (total <= 0) return options[0]!.id;

  const threshold = nextUint32(state) % total;
  let cursor = 0;
  for (const option of options) {
    cursor += option.weight;
    if (threshold < cursor) return option.id;
  }
  return options[options.length - 1]!.id;
}

export function pickManyUnique<T extends string>(
  state: XoshiroState,
  options: WeightedOption<T>[],
  count: number,
): T[] {
  const pool = [...options];
  const picked: T[] = [];
  while (picked.length < count && pool.length) {
    const choice = weightedChoice(state, pool);
    picked.push(choice);
    const idx = pool.findIndex((p) => p.id === choice);
    if (idx >= 0) pool.splice(idx, 1);
  }
  return picked;
}
