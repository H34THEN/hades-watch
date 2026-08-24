import { deriveSubstreamSeed, seedStringToState } from "@/lib/xenobiology/generation/random/seed";
import { createXoshiro128ss, type XoshiroState } from "@/lib/xenobiology/generation/random/xoshiro128ss";

export type RandomStream = {
  path: string;
  state: XoshiroState;
  nextUint32: () => number;
};

export function openStream(rootSeed: string, path: string): RandomStream {
  const derived = deriveSubstreamSeed(rootSeed, path);
  const initial = seedStringToState(derived);
  const rng = createXoshiro128ss(initial);
  return {
    path,
    state: rng.state,
    nextUint32: rng.next,
  };
}
