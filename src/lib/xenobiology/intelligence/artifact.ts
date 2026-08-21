import type { GenerationResultV1 } from "@/lib/xenobiology/generation/types";
import type { GenerationIntentV1 } from "@/lib/xenobiology/intelligence/generation-intent";

export type XenobiologyGenerationArtifact = {
  schema: "xenobiology.generation-artifact.v1";
  generatorVersion: string;
  target: string;
  seed: string;
  recipeHash: string;
  workingDesignation: string;
  entityType: string;
  plausibilitySummary: {
    grounded: number;
    plausible: number;
    speculative: number;
    exotic: number;
    conflict: number;
  };
  majorTraits: string[];
  identityCandidateSummary?: Record<string, unknown>;
  actions: Array<
    | "open_in_synthesis_engine"
    | "save_to_field_record"
    | "ask_why"
    | "reroll"
    | "mutate"
    | "derive_descendant"
  >;
  result: GenerationResultV1;
};

export function buildGenerationArtifact(result: GenerationResultV1): XenobiologyGenerationArtifact {
  const counts = { grounded: 0, plausible: 0, speculative: 0, exotic: 0, conflict: 0 };
  for (const entry of result.plausibility.entries) {
    const key = entry.classification.toLowerCase() as keyof typeof counts;
    if (key in counts) counts[key] += 1;
  }

  const dossier = result.dossier as Record<string, unknown>;
  const majorTraits: string[] = [];
  if (typeof dossier.locomotion === "string") majorTraits.push(`Locomotion: ${dossier.locomotion}`);
  if (Array.isArray(dossier.locomotion)) majorTraits.push(`Locomotion: ${(dossier.locomotion as string[]).join(", ")}`);
  if (typeof dossier.trophicRole === "string") majorTraits.push(`Trophic role: ${dossier.trophicRole}`);
  if (typeof dossier.metabolism === "string") majorTraits.push(`Metabolism: ${dossier.metabolism}`);
  if (Array.isArray(dossier.sensorySystems)) {
    majorTraits.push(`Senses: ${(dossier.sensorySystems as string[]).slice(0, 4).join(", ")}`);
  }
  if (Array.isArray(dossier.adaptations)) {
    majorTraits.push(`Adaptations: ${(dossier.adaptations as string[]).slice(0, 3).join(", ")}`);
  }

  return {
    schema: "xenobiology.generation-artifact.v1",
    generatorVersion: result.generatorVersion,
    target: result.provenance.target,
    seed: result.provenance.seed,
    recipeHash: result.recipeHash,
    workingDesignation: result.provenance.workingDesignation,
    entityType: result.entityType,
    plausibilitySummary: counts,
    majorTraits,
    identityCandidateSummary: result.identityCandidate
      ? {
          entityKey: result.identityCandidate.entityKey,
          bodyPlan: result.identityCandidate.bodyPlan,
          metabolism: result.identityCandidate.metabolism,
        }
      : undefined,
    actions: [
      "open_in_synthesis_engine",
      "save_to_field_record",
      "ask_why",
      "reroll",
      "mutate",
      "derive_descendant",
    ],
    result,
  };
}

export type XenobiologyWorkflowMode =
  | "synthesize"
  | "enrich"
  | "explain"
  | "refine-art"
  | "evolve";

export type XenobiologyWorkflowContext = {
  mode: XenobiologyWorkflowMode;
  pendingIntent?: GenerationIntentV1;
  currentResult?: GenerationResultV1;
  selectedRecordId?: string;
  publicFingerprint?: string;
};

export const XENOBIOLOGY_HANDOFF_STORAGE_KEY = "hadeswatch:xenobiology:handoff-recipe";
