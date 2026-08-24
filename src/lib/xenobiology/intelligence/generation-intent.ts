import { z } from "zod";
import {
  GENERATION_TARGETS,
  MUTATION_STRENGTHS,
  SCIENCE_MODES,
} from "@/lib/xenobiology/generation/constants";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export const GENERATION_INTENT_SCHEMA = "xenobiology.generation-intent.v1" as const;

/** Keys forbidden on generation intent — identity and authority fields belong to the generator only. */
export const FORBIDDEN_INTENT_KEYS = [
  "identityPayload",
  "fingerprint",
  "fullFingerprint",
  "displayFingerprint",
  "registryId",
  "registryEntryId",
  "ownerId",
  "recordId",
  "discoveryClaimant",
  "canonicalName",
  "published",
  "sealed",
  "identityCandidate",
] as const;

const constraintDomainSchema = z
  .object({
    gravityRegime: z.string().trim().max(80).optional(),
    atmosphere: z.string().trim().max(80).optional(),
    temperature: z.string().trim().max(80).optional(),
    biomeArchetype: z.string().trim().max(80).optional(),
    bodyPlan: z.string().trim().max(80).optional(),
    locomotion: z.string().trim().max(80).optional(),
    trophicRole: z.string().trim().max(80).optional(),
    metabolism: z.string().trim().max(80).optional(),
    producerStrategy: z.string().trim().max(80).optional(),
    sensoryPreferences: z.array(z.string().trim().max(80)).max(8).optional(),
    sensoryExclusions: z.array(z.string().trim().max(80)).max(8).optional(),
    activityCycle: z.enum(["diurnal", "nocturnal", "crepuscular", "cathemeral"]).optional(),
    sizeRegime: z.enum(["micro", "small", "medium", "large", "giant"]).optional(),
  })
  .strict();

export const generationIntentBodySchema = z
  .object({
    schema: z.literal(GENERATION_INTENT_SCHEMA),
    target: z.enum(GENERATION_TARGETS),
    scienceMode: z.enum(SCIENCE_MODES).optional(),
    constraints: constraintDomainSchema.optional(),
    locks: z.array(z.string().trim().max(64)).max(24).optional(),
    rerollDomain: z.string().trim().max(64).optional(),
    seed: z.string().trim().min(1).max(128).optional(),
    parentRecipeHash: z.string().trim().max(128).optional(),
    mutationIndex: z.number().int().min(0).max(999).optional(),
    mutationStrength: z.enum(MUTATION_STRENGTHS).optional(),
    intentNotes: z.string().trim().max(500).optional(),
  })
  .strict();

export type GenerationIntentV1 = z.infer<typeof generationIntentBodySchema>;

export class GenerationIntentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GenerationIntentError";
  }
}

function rejectForbiddenKeys(input: Record<string, unknown>, path = ""): void {
  for (const key of Object.keys(input)) {
    const full = path ? `${path}.${key}` : key;
    if ((FORBIDDEN_INTENT_KEYS as readonly string[]).includes(key)) {
      throw new GenerationIntentError(`Forbidden intent field: ${full}`);
    }
    const value = input[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      rejectForbiddenKeys(value as Record<string, unknown>, full);
    }
  }
}

export function parseGenerationIntent(input: unknown): GenerationIntentV1 {
  if (input && typeof input === "object") {
    rejectForbiddenKeys(input as Record<string, unknown>);
  }
  assertNoSecretStructuredKeys(input);
  const parsed = generationIntentBodySchema.safeParse(input);
  if (!parsed.success) {
    throw new GenerationIntentError(parsed.error.issues[0]?.message ?? "Invalid generation intent.");
  }
  return parsed.data;
}

/** Extract JSON object from model structured output (markdown fence tolerant). */
export function extractStructuredJson(text: string): unknown {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new GenerationIntentError("No structured JSON object found in model output.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}
