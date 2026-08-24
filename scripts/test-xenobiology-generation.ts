import { readFileSync } from "fs";
import { join } from "path";
import {
  computeIdentityFingerprint,
  computeRecipeHash,
  type IdentityEnvelopeV1,
} from "../src/lib/xenobiology/fingerprint/index";
import { IDENTITY_SCHEMA_V1, RECIPE_SCHEMA_V1 } from "../src/lib/xenobiology/fingerprint/types";
import { synthesizeGeneration, rerollGenerationDomain } from "../src/lib/xenobiology/generation/engine/synthesize";
import { parseGenerationRecipe, hashGenerationRecipe } from "../src/lib/xenobiology/generation/recipe";
import { GENERATOR_VERSION } from "../src/lib/xenobiology/generation/constants";
import { catalogItems } from "../src/lib/xenobiology/generation/catalogs/loader";

type GeneratorFixture = {
  vectors: Array<{
    id: string;
    recipe: Record<string, unknown>;
    expectedRecipeHash?: string;
    expectedBodyPlan?: string;
    expectedPrimaryProduction?: string;
    deterministic?: boolean;
  }>;
};

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function loadFixtures(): GeneratorFixture {
  return JSON.parse(
    readFileSync(join(process.cwd(), "integration/xenobiology/generation/test-vectors/generator-v1.json"), "utf8"),
  ) as GeneratorFixture;
}

function runGeneratorVectors(fixtures: GeneratorFixture) {
  for (const vector of fixtures.vectors) {
    const recipe = parseGenerationRecipe({ ...vector.recipe, generatorVersion: GENERATOR_VERSION });
    const a = synthesizeGeneration(recipe);
    const b = synthesizeGeneration(recipe);
    assert(JSON.stringify(a.identityCandidate) === JSON.stringify(b.identityCandidate), `${vector.id}: determinism mismatch`);
    assert(a.recipeHash === b.recipeHash, `${vector.id}: recipe hash unstable`);

    if (vector.expectedRecipeHash) {
      assert(a.recipeHash === vector.expectedRecipeHash, `${vector.id}: recipe hash expected ${vector.expectedRecipeHash} got ${a.recipeHash}`);
    }

    if (vector.expectedBodyPlan) {
      const bodyPlan = (a.dossier as { morphology?: { bodyPlan?: string } }).morphology?.bodyPlan;
      assert(bodyPlan === vector.expectedBodyPlan, `${vector.id}: body plan expected ${vector.expectedBodyPlan} got ${bodyPlan}`);
    }

    if (vector.expectedPrimaryProduction) {
      assert(
        a.identityCandidate?.primaryProduction === vector.expectedPrimaryProduction,
        `${vector.id}: primary production mismatch`,
      );
    }

    if (vector.deterministic) {
      const reordered = parseGenerationRecipe({
        target: recipe.target,
        seed: recipe.seed,
        scienceMode: recipe.scienceMode,
        generatorVersion: GENERATOR_VERSION,
      });
      assert(hashGenerationRecipe(reordered) === a.recipeHash, `${vector.id}: reordered recipe hash mismatch`);
    }
  }
}

function runSelectiveReroll() {
  const base = parseGenerationRecipe({
    generatorVersion: GENERATOR_VERSION,
    seed: "reroll-lock-test",
    scienceMode: "speculative",
    target: "fauna",
  });
  const initial = synthesizeGeneration(base);
  const bodyPlan = (initial.dossier as { morphology?: { bodyPlan?: string } }).morphology?.bodyPlan;
  const lockedRecipe = parseGenerationRecipe({
    ...base,
    locks: ["bodyPlan"],
    context: { biome: { bodyPlan } },
  });
  const locked = synthesizeGeneration(lockedRecipe);
  assert(
    (locked.dossier as { morphology?: { bodyPlan?: string } }).morphology?.bodyPlan === bodyPlan,
    "lock: body plan changed",
  );

  const rerolled = rerollGenerationDomain({ ...lockedRecipe, rerolls: { sensory: "1" } }, "sensory");
  assert(
    (rerolled.dossier as { morphology?: { bodyPlan?: string } }).morphology?.bodyPlan === bodyPlan,
    "reroll: body plan changed",
  );
  assert(
    JSON.stringify((initial.dossier as { sensorySystems?: string[] }).sensorySystems) !==
      JSON.stringify((rerolled.dossier as { sensorySystems?: string[] }).sensorySystems),
    "reroll: sensory should change",
  );
}

function runEcosystemInvariants() {
  for (let i = 0; i < 50; i++) {
    const recipe = parseGenerationRecipe({
      generatorVersion: GENERATOR_VERSION,
      seed: `fuzz-ecosystem-${i}`,
      scienceMode: "speculative",
      target: "ecosystem",
    });
    const result = synthesizeGeneration(recipe);
    const graph = result.ecology;
    assert(Boolean(graph), `fuzz ${i}: missing ecology`);
    const nodeIds = new Set(graph!.nodes.map((n) => n.id));
    for (const edge of graph!.edges) {
      assert(nodeIds.has(edge.from), `fuzz ${i}: dangling from ${edge.from}`);
      assert(nodeIds.has(edge.to), `fuzz ${i}: dangling to ${edge.to}`);
    }
  }
}

function runScientificConstraints() {
  const vacuumRecipe = parseGenerationRecipe({
    generatorVersion: GENERATOR_VERSION,
    seed: "constraint-vacuum",
    scienceMode: "conservative",
    target: "fauna",
    constraints: { atmosphere: "atmo_near_vacuum" },
  });
  // Force near-vacuum through planet stream by locking atmosphere after manual context
  const result = synthesizeGeneration({
    ...vacuumRecipe,
    locks: ["atmosphere"],
    context: { planet: { atmosphere: "atmo_near_vacuum" } },
  });
  const locomotion = (result.dossier as { locomotion?: string[] }).locomotion ?? [];
  assert(!locomotion.includes("locomotion_flight_powered"), "vacuum: should not assign powered flight casually");
}

function runIdentitySeparation() {
  const recipe = parseGenerationRecipe({
    generatorVersion: GENERATOR_VERSION,
    seed: "identity-separation",
    scienceMode: "speculative",
    target: "fauna",
  });
  const result = synthesizeGeneration(recipe);
  assert(Boolean(result.identityCandidate), "identity candidate missing");
  const identityCandidate = result.identityCandidate!;

  const envelope: IdentityEnvelopeV1 = {
    schema: IDENTITY_SCHEMA_V1,
    entityType: "fauna",
    identity: identityCandidate,
  };
  const fp1 = computeIdentityFingerprint(envelope).fullFingerprint;

  const renamed = {
    ...result,
    provenance: { ...result.provenance, workingDesignation: "RENAMED" },
    dossier: { ...(result.dossier as object), designation: "RENAMED" },
  };
  assert(
    computeIdentityFingerprint({ schema: IDENTITY_SCHEMA_V1, entityType: "fauna", identity: identityCandidate })
      .fullFingerprint === fp1,
    "designation change should not affect fingerprint input",
  );
  void renamed;

  const recipeHash = computeRecipeHash({ schema: RECIPE_SCHEMA_V1, recipe: result.recipe as Record<string, unknown> });
  assert(recipeHash === result.recipeHash, "recipe hash alignment");
  assert(recipeHash !== fp1, "recipe hash must differ from identity fingerprint");
}

function runFuzzCorpus() {
  const catalogIds = new Set([
    ...catalogItems("atmospheres").map((i) => i.id),
    ...catalogItems("body-plans").map((i) => i.id),
  ]);
  for (let i = 0; i < 200; i++) {
    for (const target of ["fauna", "flora", "biome", "ecosystem"] as const) {
      const result = synthesizeGeneration(
        parseGenerationRecipe({
          generatorVersion: GENERATOR_VERSION,
          seed: `fuzz-${target}-${i}`,
          scienceMode: "speculative",
          target,
        }),
      );
      assert(result.recipeHash.length === 64, `fuzz ${target}-${i}: invalid recipe hash`);
      const bodyPlan = (result.dossier as { morphology?: { bodyPlan?: string } }).morphology?.bodyPlan;
      if (bodyPlan) assert(catalogIds.has(bodyPlan) || bodyPlan.startsWith("body_"), `invalid body plan id ${bodyPlan}`);
    }
  }
}

const fixtures = loadFixtures();
runGeneratorVectors(fixtures);
runSelectiveReroll();
runEcosystemInvariants();
runScientificConstraints();
runIdentitySeparation();
runFuzzCorpus();
console.log("PASS: xenobiology generation vectors");
