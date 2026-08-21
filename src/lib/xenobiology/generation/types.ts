import type { GenerationTarget, ScienceMode } from "@/lib/xenobiology/generation/constants";
import type { GenerationRecipeBody } from "@/lib/xenobiology/generation/recipe";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export type PlausibilityClass = "GROUNDED" | "PLAUSIBLE" | "SPECULATIVE" | "EXOTIC" | "CONFLICT";

export type PlausibilityEntry = {
  trait: string;
  classification: PlausibilityClass;
  reason: string;
};

export type RationaleEntry = {
  trait: string;
  influences: string[];
  rule: string;
  confidence: PlausibilityClass;
};

export type EcologicalEdge = {
  from: string;
  to: string;
  interaction: string;
};

export type EcologicalGraph = {
  nodes: { id: string; role: string; trophicLevel: number }[];
  edges: EcologicalEdge[];
};

export type PlanetContext = {
  worldKey: string;
  atmosphere: string;
  starClass: string;
  gravity: string;
  solvent: string;
  temperatureRegime: string;
  radiationRegime: string;
  geology: string;
  biosphereMaturity: string;
  specialEnvironment?: string;
};

export type BiomeContext = {
  biomeKey: string;
  archetype: string;
  temperatureRegime: string;
  substrate: string;
  productivity: string;
  hazards: string[];
  microhabitats: string[];
  illumination: string;
};

export type OrganismDossier = {
  designation: string;
  producerStrategy?: string;
  morphology: Record<string, string>;
  locomotion: string[];
  metabolism: string;
  trophicRole: string;
  sensorySystems: string[];
  reproduction: string;
  coloration: string;
  adaptations: string[];
  behavior: string;
};

export type GenerationResultV1 = {
  schema: "xenobiology.generation-result.v1";
  generatorVersion: string;
  recipe: GenerationRecipeBody;
  recipeHash: string;
  entityType: XenobiologyEntityType | "biosphere";
  context: {
    planet?: PlanetContext;
    biome?: BiomeContext;
  };
  identityCandidate?: Record<string, unknown>;
  dossier: Record<string, unknown>;
  ecology?: EcologicalGraph;
  plausibility: { entries: PlausibilityEntry[]; warnings: string[] };
  rationale: RationaleEntry[];
  visualization: Record<string, unknown>;
  provenance: {
    scienceMode: ScienceMode;
    target: GenerationTarget;
    seed: string;
    workingDesignation: string;
  };
  biosphere?: {
    planet: PlanetContext;
    biomes: BiomeContext[];
    flora: OrganismDossier[];
    fauna: OrganismDossier[];
    ecosystem: EcologicalGraph;
    clade?: { lineage: string[]; derivedTraits: string[] };
  };
};
