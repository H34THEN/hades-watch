import { readFileSync } from "fs";
import { join } from "path";
import { createXoshiro128ss } from "../src/lib/xenobiology/generation/random/xoshiro128ss";
import { seedStringToState } from "../src/lib/xenobiology/generation/random/seed";
import { weightedChoice } from "../src/lib/xenobiology/generation/random/weighted-choice";

type PrngFixture = {
  initialState: [number, number, number, number];
  expectedOutputs: number[];
  seedVectors: Array<{ id: string; seed: string; stateWords: [number, number, number, number] }>;
};

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function loadFixtures(): PrngFixture {
  return JSON.parse(
    readFileSync(join(process.cwd(), "integration/xenobiology/generation/test-vectors/prng-v1.json"), "utf8"),
  ) as PrngFixture;
}

function runPrngVectors(fixtures: PrngFixture) {
  const rng = createXoshiro128ss(fixtures.initialState);
  for (let i = 0; i < fixtures.expectedOutputs.length; i++) {
    const value = rng.next() >>> 0;
    assert(value === fixtures.expectedOutputs[i], `PRNG output ${i}: expected ${fixtures.expectedOutputs[i]} got ${value}`);
  }

  for (const vector of fixtures.seedVectors) {
    const state = seedStringToState(vector.seed);
    for (let i = 0; i < 4; i++) {
      assert(
        state[i] === vector.stateWords[i],
        `${vector.id}: state word ${i} expected ${vector.stateWords[i]} got ${state[i]}`,
      );
    }
  }

  const stream = createXoshiro128ss(seedStringToState("weighted-test"));
  const choice = weightedChoice(stream.state, [
    { id: "alpha", weight: 100 },
    { id: "beta", weight: 900 },
  ]);
  assert(choice === "alpha" || choice === "beta", "weighted choice returned valid id");
}

runPrngVectors(loadFixtures());
console.log("PASS: xenobiology PRNG vectors");
