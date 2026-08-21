"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import {
  synthesizeGeneration,
  parseGenerationRecipe,
  randomRootSeed,
  normalizeTextSeed,
  type GenerationResultV1,
} from "@/lib/xenobiology/generation";
import { GENERATOR_VERSION, GENERATION_RESULT_SCHEMA } from "@/lib/xenobiology/generation/constants";
import { rerollGenerationDomain } from "@/lib/xenobiology/generation/engine/synthesize";
import { entityTypeToPrisma } from "@/lib/xenobiology/enums";
import { sanitizeRecordTitle } from "@/lib/xenobiology/schema";
import { prisma } from "@/lib/prisma";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function recordEntityType(result: GenerationResultV1): XenobiologyEntityType {
  if (result.entityType === "biosphere") return "ecosystem";
  return result.entityType;
}

export async function generateSynthesisAction(input: {
  seed?: string;
  scienceMode?: string;
  target?: string;
  constraints?: Record<string, string>;
  locks?: string[];
  rerolls?: Record<string, string>;
  parentRecipeHash?: string | null;
  mutationIndex?: number | null;
}): Promise<ActionResult<GenerationResultV1>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    await rateLimitOrThrow({ key: `xeno-generation:${auth.id}`, limit: 120, windowSec: 60 });
  } catch (error) {
    if (error instanceof RateLimitError) return { ok: false, error: error.message };
    throw error;
  }

  const seed = input.seed?.trim() ? normalizeTextSeed(input.seed) : randomRootSeed();

  try {
    const recipe = parseGenerationRecipe({
      generatorVersion: GENERATOR_VERSION,
      seed,
      scienceMode: input.scienceMode ?? "speculative",
      target: input.target ?? "fauna",
      constraints: input.constraints,
      locks: input.locks,
      rerolls: input.rerolls,
      parentRecipeHash: input.parentRecipeHash ?? null,
      mutationIndex: input.mutationIndex ?? null,
    });
    const result = synthesizeGeneration(recipe);
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Generation failed." };
  }
}

export async function rerollSynthesisDomainAction(
  recipeJson: string,
  domain: string,
): Promise<ActionResult<GenerationResultV1>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const recipe = parseGenerationRecipe(JSON.parse(recipeJson));
    const result = rerollGenerationDomain(recipe, domain);
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Reroll failed." };
  }
}

export async function importRecipeHandoffAction(recipeJson: string): Promise<ActionResult<GenerationResultV1>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const recipe = parseGenerationRecipe(JSON.parse(recipeJson));
    const result = synthesizeGeneration(recipe);
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Handoff import failed." };
  }
}

export async function saveGeneratedFieldRecordAction(input: {
  resultJson: string;
  title?: string;
  fieldNotes?: string;
  assistance?: {
    agentId: string;
    agentVersion: string;
    modelId?: string;
    templateId?: string;
    assistanceType?: string;
  };
}): Promise<ActionResult<{ recordId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  let result: GenerationResultV1;
  try {
    result = JSON.parse(input.resultJson) as GenerationResultV1;
  } catch {
    return { ok: false, error: "Invalid generation result." };
  }

  const entityType = recordEntityType(result);
  const title = sanitizeRecordTitle(
    input.title?.trim() || result.provenance.workingDesignation || `${entityType} field record`,
  );

  const record = await prisma.xenobiologyRecord.create({
    data: {
      ownerId: auth.id,
      entityType: entityTypeToPrisma(entityType),
      title,
      fieldNotes: input.fieldNotes ?? "",
      visibility: "PRIVATE",
      discoverySource: "WORKSHOP",
      recordState: "ACTIVE",
      identityPayload: result.identityCandidate ? (result.identityCandidate as object) : undefined,
      generationRecipeHash: result.recipeHash,
      generatorVersion: result.generatorVersion,
      generationRecipe: result.recipe as object,
      generationResultSchemaVersion: GENERATION_RESULT_SCHEMA,
      generationProvenance: {
        scienceMode: result.provenance.scienceMode,
        target: result.provenance.target,
        seed: result.provenance.seed,
        recipeHash: result.recipeHash,
        ...(input.assistance
          ? {
              assisted: true,
              agentId: input.assistance.agentId,
              agentVersion: input.assistance.agentVersion,
              modelId: input.assistance.modelId,
              templateId: input.assistance.templateId,
              assistanceType: input.assistance.assistanceType ?? "constraint_translation",
            }
          : {}),
      } as object,
      generationProvenanceStatus: "generated_exact",
    },
  });

  await writeAuditLog({
    action: "xenobiology.generation.saved",
    actorId: auth.id,
    metadata: {
      recordId: record.id,
      entityType,
      generatorVersion: result.generatorVersion,
      recipeHash: result.recipeHash,
      saved: true,
    },
  });

  revalidatePath("/xenobiology/my-records");
  revalidatePath("/xenobiology/generate");
  revalidatePath(`/xenobiology/record/${record.id}`);

  return { ok: true, data: { recordId: record.id } };
}
