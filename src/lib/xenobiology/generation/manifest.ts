import {
  GENERATOR_VERSION,
  GENERATION_RESULT_SCHEMA,
  PRNG_ID,
  SCIENCE_MODES,
  SCIENCE_MODE_LABELS,
  GENERATION_TARGETS,
} from "@/lib/xenobiology/generation/constants";
import { catalogManifestChecksums, catalogVersions } from "@/lib/xenobiology/generation/catalogs/loader";
import { RECIPE_SCHEMA_V1, IDENTITY_SCHEMA_V1 } from "@/lib/xenobiology/fingerprint/types";

export function getGenerationManifest() {
  return {
    generatorVersion: GENERATOR_VERSION,
    recipeSchemas: [RECIPE_SCHEMA_V1],
    resultSchemas: [GENERATION_RESULT_SCHEMA],
    identitySchemas: [IDENTITY_SCHEMA_V1],
    prng: PRNG_ID,
    scienceModes: SCIENCE_MODES.map((mode) => ({
      id: mode,
      label: SCIENCE_MODE_LABELS[mode],
    })),
    generationTargets: GENERATION_TARGETS,
    catalogs: catalogVersions(),
    catalogChecksums: catalogManifestChecksums(),
    offlineCompanionGenerator: "planned",
  };
}
