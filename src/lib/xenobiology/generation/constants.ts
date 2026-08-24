export const GENERATOR_VERSION = "xenobiology.generator.v1" as const;
export const GENERATION_RESULT_SCHEMA = "xenobiology.generation-result.v1" as const;
export const VISUALIZATION_PROMPT_SCHEMA = "xenobiology.visualization-prompt.v1" as const;
export const PLAUSIBILITY_LEDGER_SCHEMA = "xenobiology.plausibility-ledger.v1" as const;
export const ECOLOGICAL_GRAPH_SCHEMA = "xenobiology.ecological-graph.v1" as const;

export const PRNG_ID = "xoshiro128ss" as const;

export const SCIENCE_MODES = ["conservative", "speculative", "wild"] as const;
export type ScienceMode = (typeof SCIENCE_MODES)[number];

export const SCIENCE_MODE_LABELS: Record<ScienceMode, string> = {
  conservative: "Conservative Xenobiology",
  speculative: "Speculative Xenobiology",
  wild: "Strange Worlds",
};

export const GENERATION_TARGETS = [
  "planet",
  "biome",
  "flora",
  "fauna",
  "ecosystem",
  "clade",
  "biosphere",
] as const;

export type GenerationTarget = (typeof GENERATION_TARGETS)[number];

export const MUTATION_STRENGTHS = ["minimal", "moderate", "divergent"] as const;
export type MutationStrength = (typeof MUTATION_STRENGTHS)[number];

export const MAX_BIOSPHERE_BIOMES = 4;
export const MAX_BIOSPHERE_ORGANISMS = 16;
export const MAX_ECOSYSTEM_NODES = 24;
export const MAX_RECIPE_JSON_BYTES = 64_000;
