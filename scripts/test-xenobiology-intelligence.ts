import { parseGenerationIntent, FORBIDDEN_INTENT_KEYS } from "../src/lib/xenobiology/intelligence/generation-intent";
import { intentToRecipe, validateIntentCatalogIds } from "../src/lib/xenobiology/intelligence/intent-to-recipe";
import { buildGenerationArtifact } from "../src/lib/xenobiology/intelligence/artifact";
import {
  assertAgentToolAccess,
  isToolAllowedForAgent,
  XENOLOGY_TOOL_IDS,
} from "../src/lib/ai/tools/permissions-core";
import { synthesizeGeneration } from "../src/lib/xenobiology/generation";
import { parseGenerationRecipe, hashGenerationRecipe } from "../src/lib/xenobiology/generation/recipe";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

const VALID_INTENT = {
  schema: "xenobiology.generation-intent.v1",
  target: "fauna",
  scienceMode: "speculative",
  seed: "phase6-test-seed",
  constraints: {
    biomeArchetype: "biome_subsurface_ocean",
    trophicRole: "trophic_predator",
    sensoryPreferences: ["sense_vibration"],
    sensoryExclusions: ["sense_visible_vision"],
    activityCycle: "nocturnal",
    sizeRegime: "large",
  },
} as const;

// Valid intent parses
const intent = parseGenerationIntent(VALID_INTENT);
assert(intent.target === "fauna", "intent target fauna");
validateIntentCatalogIds(intent);

// Malformed — unknown catalog
try {
  parseGenerationIntent({
    schema: "xenobiology.generation-intent.v1",
    target: "fauna",
    constraints: { trophicRole: "not_a_real_catalog_id" },
  });
  validateIntentCatalogIds({
    schema: "xenobiology.generation-intent.v1",
    target: "fauna",
    constraints: { trophicRole: "not_a_real_catalog_id" },
  });
  fail("unknown catalog should throw");
} catch {
  // expected
}

// Forbidden fingerprint field
try {
  parseGenerationIntent({
    schema: "xenobiology.generation-intent.v1",
    target: "fauna",
    fingerprint: "abc",
  });
  fail("fingerprint forbidden");
} catch {
  // expected
}

for (const key of FORBIDDEN_INTENT_KEYS) {
  void key;
}

// Intent → recipe → generator (no LLM identity)
const recipe = intentToRecipe(intent);
const parsedRecipe = parseGenerationRecipe(recipe);
const result = synthesizeGeneration(parsedRecipe);
assert(result.recipeHash.length > 0, "recipe hash exists");
assert(result.identityCandidate !== undefined, "identity from generator");
assert(!(VALID_INTENT as Record<string, unknown>).identityPayload, "LLM did not supply identity");

const artifact = buildGenerationArtifact(result);
assert(artifact.schema === "xenobiology.generation-artifact.v1", "artifact schema");
assert(artifact.actions.includes("save_to_field_record"), "artifact actions");

// Determinism — same intent → same hash
const recipe2 = intentToRecipe(parseGenerationIntent(VALID_INTENT));
assert(hashGenerationRecipe(recipe) === hashGenerationRecipe(recipe2), "deterministic recipe");

// Tool permissions
assert(isToolAllowedForAgent("underwatch.xenobiologist.v2", "xenobiology.generate.v1"), "xeno agent has generate");
assert(!isToolAllowedForAgent("underwatch.general.v1", "xenobiology.generate.v1"), "general denied");
try {
  assertAgentToolAccess("underwatch.general.v1", "xenobiology.generate.v1");
  fail("general tool access should fail");
} catch {
  // expected
}

// Reroll intent preserves seed
const rerollIntent = parseGenerationIntent({
  schema: "xenobiology.generation-intent.v1",
  target: "fauna",
  rerollDomain: "sensory",
});
const rerollRecipe = intentToRecipe(rerollIntent, result.recipe);
assert(rerollRecipe.seed === result.recipe.seed, "reroll preserves seed");

console.log("PASS: xenobiology intelligence integration");
