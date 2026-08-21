import { z } from "zod";
import {
  GENERATOR_VERSION,
  GENERATION_TARGETS,
  MAX_RECIPE_JSON_BYTES,
  MUTATION_STRENGTHS,
  SCIENCE_MODES,
} from "@/lib/xenobiology/generation/constants";
import { computeRecipeHash } from "@/lib/xenobiology/fingerprint/fingerprint";
import { RECIPE_SCHEMA_V1 } from "@/lib/xenobiology/fingerprint/types";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export const generationRecipeBodySchema = z.object({
  generatorVersion: z.literal(GENERATOR_VERSION),
  seed: z.string().trim().min(1).max(128),
  scienceMode: z.enum(SCIENCE_MODES),
  target: z.enum(GENERATION_TARGETS),
  context: z
    .object({
      planet: z.record(z.string(), z.unknown()).optional(),
      biome: z.record(z.string(), z.unknown()).optional(),
      parentEntityId: z.string().optional(),
    })
    .optional(),
  constraints: z.record(z.string(), z.string()).optional(),
  locks: z.array(z.string()).optional(),
  rerolls: z.record(z.string(), z.string().regex(/^[0-9]+$/)).optional(),
  parentRecipeHash: z.string().nullable().optional(),
  mutationIndex: z.number().int().min(0).max(999).nullable().optional(),
  mutationStrength: z.enum(MUTATION_STRENGTHS).optional(),
});

export type GenerationRecipeBody = z.infer<typeof generationRecipeBodySchema>;

export function parseGenerationRecipe(input: unknown): GenerationRecipeBody {
  const parsed = generationRecipeBodySchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid generation recipe.");
  }
  assertNoSecretStructuredKeys(parsed.data);
  const bytes = Buffer.byteLength(JSON.stringify(parsed.data), "utf8");
  if (bytes > MAX_RECIPE_JSON_BYTES) {
    throw new Error("Generation recipe exceeds size limit.");
  }
  return parsed.data;
}

export function hashGenerationRecipe(recipe: GenerationRecipeBody): string {
  return computeRecipeHash({
    schema: RECIPE_SCHEMA_V1,
    recipe: recipe as unknown as Record<string, unknown>,
  });
}

export function isLocked(locks: string[] | undefined, key: string): boolean {
  return locks?.includes(key) ?? false;
}
