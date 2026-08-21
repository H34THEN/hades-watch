import { z } from "zod";
import { generationIntentBodySchema } from "@/lib/xenobiology/intelligence/generation-intent";
import { generationRecipeBodySchema } from "@/lib/xenobiology/generation/recipe";
import type { GenerationResultV1 } from "@/lib/xenobiology/generation/types";

export const generateToolInputSchema = z.object({
  intent: generationIntentBodySchema,
  existingRecipe: generationRecipeBodySchema.optional(),
});

export const generateToolOutputSchema = z.object({
  result: z.custom<GenerationResultV1>(),
});

export const validateGenerationInputSchema = z.object({
  recipe: generationRecipeBodySchema,
  result: z.custom<GenerationResultV1>().optional(),
});

export const validateGenerationOutputSchema = z.object({
  valid: z.boolean(),
  recipeHash: z.string(),
  plausibilityConflicts: z.array(z.string()),
});

export const getOwnRecordInputSchema = z.object({
  recordId: z.string().uuid(),
  includeFieldNotes: z.boolean().optional(),
});

export const getOwnRecordOutputSchema = z.object({
  recordId: z.string(),
  title: z.string(),
  entityType: z.string(),
  visibility: z.string(),
  displayFingerprint: z.string().nullable(),
  generationRecipeHash: z.string().nullable(),
  structuredSummary: z.record(z.string(), z.unknown()).optional(),
  fieldNotesExcerpt: z.string().optional(),
});

export const getPublicEntryInputSchema = z.object({
  fullFingerprint: z.string().regex(/^[0-9a-f]{64}$/),
});

export const getPublicEntryOutputSchema = z.object({
  fullFingerprint: z.string(),
  entityType: z.string(),
  publicTitle: z.string(),
  publicSummary: z.string().nullable(),
  publicFieldNote: z.string().nullable(),
  publishedAt: z.string(),
});

export const getGeneratorOptionsInputSchema = z.object({}).strict();

export const getGeneratorOptionsOutputSchema = z.object({
  targets: z.array(z.object({ id: z.string(), label: z.string() })),
  scienceModes: z.array(z.object({ id: z.string(), label: z.string() })),
  groups: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      options: z.array(z.object({ id: z.string(), label: z.string() })),
    }),
  ),
});
