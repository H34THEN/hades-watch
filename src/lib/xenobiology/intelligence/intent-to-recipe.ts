import {
  catalogItems,
  catalogTraitGroup,
} from "@/lib/xenobiology/generation/catalogs/loader";
import { GENERATOR_VERSION } from "@/lib/xenobiology/generation/constants";
import type { GenerationRecipeBody } from "@/lib/xenobiology/generation/recipe";
import {
  extractStructuredJson,
  GenerationIntentError,
  parseGenerationIntent,
  type GenerationIntentV1,
} from "@/lib/xenobiology/intelligence/generation-intent";
import { normalizeTextSeed, randomRootSeed } from "@/lib/xenobiology/generation/random/seed";

const CATALOG_VALIDATORS: Record<string, () => Set<string>> = {
  gravityRegime: () => new Set(catalogItems("gravity-regimes").map((i) => i.id)),
  atmosphere: () => new Set(catalogItems("atmospheres").map((i) => i.id)),
  temperature: () =>
    new Set(["temp_cold", "temp_temperate", "temp_warm", "temp_hot", "temp_freezing"]),
  biomeArchetype: () => new Set(catalogItems("biome-archetypes").map((i) => i.id)),
  bodyPlan: () => new Set(catalogItems("body-plans").map((i) => i.id)),
  locomotion: () => new Set(catalogItems("locomotion").map((i) => i.id)),
  trophicRole: () => new Set(catalogItems("trophic-roles").map((i) => i.id)),
  metabolism: () => new Set(catalogItems("metabolisms").map((i) => i.id)),
  producerStrategy: () => new Set(catalogItems("producer-strategies").map((i) => i.id)),
  sensory: () => new Set(catalogTraitGroup("sensory").map((i) => i.id)),
};

function assertCatalogId(field: string, id: string, catalogKey: keyof typeof CATALOG_VALIDATORS): void {
  const allowed = CATALOG_VALIDATORS[catalogKey]?.();
  if (!allowed?.has(id)) {
    throw new GenerationIntentError(`Unknown catalog ID for ${field}: ${id}`);
  }
}

export function validateIntentCatalogIds(intent: GenerationIntentV1): void {
  const c = intent.constraints;
  if (!c) return;

  if (c.gravityRegime) assertCatalogId("gravityRegime", c.gravityRegime, "gravityRegime");
  if (c.atmosphere) assertCatalogId("atmosphere", c.atmosphere, "atmosphere");
  if (c.temperature) assertCatalogId("temperature", c.temperature, "temperature");
  if (c.biomeArchetype) assertCatalogId("biomeArchetype", c.biomeArchetype, "biomeArchetype");
  if (c.bodyPlan) assertCatalogId("bodyPlan", c.bodyPlan, "bodyPlan");
  if (c.locomotion) assertCatalogId("locomotion", c.locomotion, "locomotion");
  if (c.trophicRole) assertCatalogId("trophicRole", c.trophicRole, "trophicRole");
  if (c.metabolism) assertCatalogId("metabolism", c.metabolism, "metabolism");
  if (c.producerStrategy) assertCatalogId("producerStrategy", c.producerStrategy, "producerStrategy");

  for (const id of c.sensoryPreferences ?? []) assertCatalogId("sensoryPreferences", id, "sensory");
  for (const id of c.sensoryExclusions ?? []) assertCatalogId("sensoryExclusions", id, "sensory");
}

/** Map validated intent → generator recipe (request only, not identity). */
export function intentToRecipe(intent: GenerationIntentV1, existing?: GenerationRecipeBody): GenerationRecipeBody {
  validateIntentCatalogIds(intent);

  const constraints: Record<string, string> = { ...(existing?.constraints ?? {}) };
  const locks = new Set(existing?.locks ?? intent.locks ?? []);
  const c = intent.constraints;

  if (c?.locomotion) {
    constraints.locomotion = c.locomotion;
    locks.add("locomotion");
  }
  if (c?.trophicRole) {
    constraints.trophicRole = c.trophicRole;
    locks.add("trophicRole");
  }
  if (c?.temperature) constraints.temperature = c.temperature;
  if (c?.atmosphere) {
    constraints.atmosphere = c.atmosphere;
    locks.add("atmosphere");
  }

  const context: GenerationRecipeBody["context"] = { ...(existing?.context ?? {}) };

  if (c?.gravityRegime) {
    context.planet = { ...(context.planet ?? {}), gravity: c.gravityRegime };
    locks.add("gravity");
  }
  if (c?.biomeArchetype) {
    context.biome = { ...(context.biome ?? {}), archetype: c.biomeArchetype };
    locks.add("biomeArchetype");
  }
  if (c?.bodyPlan) {
    context.biome = { ...(context.biome ?? {}), bodyPlan: c.bodyPlan };
    locks.add("bodyPlan");
  }

  if (c?.sensoryPreferences?.length) {
    constraints.sensoryPreference = c.sensoryPreferences[0]!;
  }
  if (c?.sensoryExclusions?.length) {
    constraints.sensoryExclusion = c.sensoryExclusions[0]!;
  }

  const seed = intent.seed?.trim()
    ? normalizeTextSeed(intent.seed)
    : existing?.seed ?? randomRootSeed();

  const recipe: GenerationRecipeBody = {
    generatorVersion: GENERATOR_VERSION,
    seed,
    scienceMode: intent.scienceMode ?? existing?.scienceMode ?? "speculative",
    target: intent.target ?? existing?.target ?? "fauna",
    context: Object.keys(context).length ? context : undefined,
    constraints: Object.keys(constraints).length ? constraints : undefined,
    locks: locks.size ? [...locks] : undefined,
    rerolls: existing?.rerolls,
    parentRecipeHash: intent.parentRecipeHash ?? existing?.parentRecipeHash ?? null,
    mutationIndex: intent.mutationIndex ?? existing?.mutationIndex ?? null,
    mutationStrength: intent.mutationStrength ?? existing?.mutationStrength,
  };

  if (intent.rerollDomain && existing) {
    const count = Number.parseInt(existing.rerolls?.[intent.rerollDomain] ?? "0", 10) + 1;
    recipe.rerolls = { ...(existing.rerolls ?? {}), [intent.rerollDomain]: String(count) };
    recipe.target = existing.target;
    recipe.seed = existing.seed;
    recipe.scienceMode = existing.scienceMode;
    recipe.constraints = existing.constraints;
    recipe.locks = existing.locks;
    recipe.context = existing.context;
  }

  return recipe;
}

export function interpretGenerationIntentFromModelOutput(text: string): GenerationIntentV1 {
  const raw = extractStructuredJson(text);
  const intent = parseGenerationIntent(raw);
  validateIntentCatalogIds(intent);
  return intent;
}
