import {
  hashGenerationRecipe,
  parseGenerationRecipe,
} from "@/lib/xenobiology/generation/recipe";
import {
  synthesizeGeneration,
  rerollGenerationDomain,
} from "@/lib/xenobiology/generation/engine/synthesize";
import { intentToRecipe } from "@/lib/xenobiology/intelligence/intent-to-recipe";
import { getSafeGeneratorOptions } from "@/lib/xenobiology/intelligence/generator-options";
import { getPublicRegistryDetail } from "@/lib/xenobiology/compendium/queries";
import { getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import type { ToolDefinition } from "@/lib/ai/tools/types";
import { ToolExecutionError } from "@/lib/ai/tools/types";
import {
  generateToolInputSchema,
  generateToolOutputSchema,
  getGeneratorOptionsInputSchema,
  getGeneratorOptionsOutputSchema,
  getOwnRecordInputSchema,
  getOwnRecordOutputSchema,
  getPublicEntryInputSchema,
  getPublicEntryOutputSchema,
  validateGenerationInputSchema,
  validateGenerationOutputSchema,
} from "@/lib/ai/tools/xenobiology/schemas";

const XENO_AGENT_V2 = "underwatch.xenobiologist.v2";

export const xenobiologyGenerateTool: ToolDefinition<
  typeof generateToolInputSchema,
  typeof generateToolOutputSchema
> = {
  id: "xenobiology.generate.v1",
  version: "1",
  description: "Invoke deterministic Synthesis Engine from validated generation intent.",
  mutating: false,
  inputSchema: generateToolInputSchema,
  outputSchema: generateToolOutputSchema,
  allowedAgentIds: [XENO_AGENT_V2],
  timeoutMs: 30_000,
  async execute(input) {
    const recipe = intentToRecipe(input.intent, input.existingRecipe);
    const parsed = parseGenerationRecipe(recipe);
    const result =
      input.intent.rerollDomain && input.existingRecipe
        ? rerollGenerationDomain(parsed, input.intent.rerollDomain)
        : synthesizeGeneration(parsed);
    return { result };
  },
};

export const xenobiologyValidateTool: ToolDefinition<
  typeof validateGenerationInputSchema,
  typeof validateGenerationOutputSchema
> = {
  id: "xenobiology.validate-generation.v1",
  version: "1",
  description: "Validate recipe and plausibility without persisting.",
  mutating: false,
  inputSchema: validateGenerationInputSchema,
  outputSchema: validateGenerationOutputSchema,
  allowedAgentIds: [XENO_AGENT_V2],
  timeoutMs: 10_000,
  async execute(input) {
    const recipe = parseGenerationRecipe(input.recipe);
    const hash = hashGenerationRecipe(recipe);
    const result = input.result ?? synthesizeGeneration(recipe);
    const conflicts = result.plausibility.entries
      .filter((e) => e.classification === "CONFLICT")
      .map((e) => `${e.trait}: ${e.reason}`);
    return { valid: conflicts.length === 0, recipeHash: hash, plausibilityConflicts: conflicts };
  },
};

export const xenobiologyGetOwnRecordTool: ToolDefinition<
  typeof getOwnRecordInputSchema,
  typeof getOwnRecordOutputSchema
> = {
  id: "xenobiology.get-own-record.v1",
  version: "1",
  description: "Read one owner-scoped Xenobiology field record by explicit ID.",
  mutating: false,
  inputSchema: getOwnRecordInputSchema,
  outputSchema: getOwnRecordOutputSchema,
  allowedAgentIds: [XENO_AGENT_V2],
  timeoutMs: 8_000,
  async execute(input, ctx) {
    const record = await getMyXenobiologyRecord(ctx.userId, input.recordId);
    if (!record) {
      throw new ToolExecutionError("XENO_RECORD_UNAVAILABLE", "Record unavailable.", 404);
    }

    const structuredSummary = record.generationRecipe
      ? { recipeHash: record.generationRecipeHash, generatorVersion: record.generatorVersion }
      : undefined;

    return {
      recordId: record.id,
      title: record.title,
      entityType: entityTypeFromPrisma(record.entityType),
      visibility: record.visibility.toLowerCase(),
      displayFingerprint: record.displayFingerprint,
      generationRecipeHash: record.generationRecipeHash,
      structuredSummary,
      fieldNotesExcerpt:
        input.includeFieldNotes && record.fieldNotes
          ? record.fieldNotes.slice(0, 500)
          : undefined,
    };
  },
};

export const xenobiologyGetPublicEntryTool: ToolDefinition<
  typeof getPublicEntryInputSchema,
  typeof getPublicEntryOutputSchema
> = {
  id: "xenobiology.get-public-entry.v1",
  version: "1",
  description: "Read public Compendium entry by fingerprint.",
  mutating: false,
  inputSchema: getPublicEntryInputSchema,
  outputSchema: getPublicEntryOutputSchema,
  allowedAgentIds: [XENO_AGENT_V2],
  timeoutMs: 8_000,
  async execute(input) {
    const detail = await getPublicRegistryDetail(input.fullFingerprint);
    if (!detail?.observations?.length) {
      throw new ToolExecutionError("XENO_PUBLIC_UNAVAILABLE", "Public entry unavailable.", 404);
    }
    const obs = detail.observations[0]!;
    return {
      fullFingerprint: obs.fullFingerprint,
      entityType: obs.entityType,
      publicTitle: obs.publicTitle,
      publicSummary: obs.publicSummary,
      publicFieldNote: obs.publicFieldNote,
      publishedAt: obs.publishedAt.toISOString(),
    };
  },
};

export const xenobiologyGetGeneratorOptionsTool: ToolDefinition<
  typeof getGeneratorOptionsInputSchema,
  typeof getGeneratorOptionsOutputSchema
> = {
  id: "xenobiology.get-generator-options.v1",
  version: "1",
  description: "Return safe generator catalog options for intent construction.",
  mutating: false,
  inputSchema: getGeneratorOptionsInputSchema,
  outputSchema: getGeneratorOptionsOutputSchema,
  allowedAgentIds: [XENO_AGENT_V2],
  timeoutMs: 5_000,
  async execute() {
    return getSafeGeneratorOptions();
  },
};

export const XENOLOGY_TOOLS = [
  xenobiologyGenerateTool,
  xenobiologyValidateTool,
  xenobiologyGetOwnRecordTool,
  xenobiologyGetPublicEntryTool,
  xenobiologyGetGeneratorOptionsTool,
] as const;
