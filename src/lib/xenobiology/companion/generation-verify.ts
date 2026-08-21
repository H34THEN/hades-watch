import { synthesizeGeneration, parseGenerationRecipe, hashGenerationRecipe } from "@/lib/xenobiology/generation";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export async function verifyCompanionGeneration(input: {
  generatorVersion: string;
  recipe: unknown;
  clientRecipeHash?: string;
}) {
  let recipe;
  try {
    recipe = parseGenerationRecipe(input.recipe);
  } catch (error) {
    throw new CompanionBridgeError(
      "SYNC_INVALID_RECIPE",
      error instanceof Error ? error.message : "Invalid generation recipe.",
      400,
    );
  }

  if (recipe.generatorVersion !== input.generatorVersion) {
    return {
      compatible: false,
      reason: "GENERATOR_VERSION_MISMATCH",
      serverGeneratorVersion: recipe.generatorVersion,
      recipeHash: hashGenerationRecipe(recipe),
    };
  }

  const recipeHash = hashGenerationRecipe(recipe);
  if (input.clientRecipeHash && input.clientRecipeHash !== recipeHash) {
    throw new CompanionBridgeError("SYNC_INVALID_RECIPE", "Generation recipe hash mismatch.", 400);
  }

  const result = synthesizeGeneration(recipe);
  return {
    compatible: true,
    generatorVersion: recipe.generatorVersion,
    recipeHash,
    resultSchemaVersion: result.schema,
    entityType: result.entityType,
    workingDesignation: result.provenance.workingDesignation,
  };
}
