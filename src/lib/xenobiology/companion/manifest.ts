import {
  AUTH_PROTOCOL_VERSION,
  COMPANION_CLIENT_ID,
  MANIFEST_SCHEMA,
  MAX_PULL_BATCH,
  MAX_PUSH_BATCH,
  MAX_REQUEST_BYTES,
  SYNC_PROTOCOL_VERSION,
} from "@/lib/xenobiology/companion/constants";
import { ALL_COMPANION_SCOPES } from "@/lib/xenobiology/companion/scopes";
import { GENERATION_INTENT_SCHEMA } from "@/lib/xenobiology/intelligence/generation-intent";
import { getGenerationManifest } from "@/lib/xenobiology/generation/manifest";
import { IDENTITY_SCHEMA_V1 } from "@/lib/xenobiology/fingerprint/types";

export function getCompanionManifest() {
  const generation = getGenerationManifest();
  return {
    schema: MANIFEST_SCHEMA,
    apiVersion: "1.0.0",
    authProtocol: AUTH_PROTOCOL_VERSION,
    syncProtocol: SYNC_PROTOCOL_VERSION,
    clientId: COMPANION_CLIENT_ID,
    identityVersions: [IDENTITY_SCHEMA_V1],
    generatorVersions: generation.generatorVersion ? [generation.generatorVersion] : [],
    recipeVersions: generation.recipeSchemas,
    resultVersions: generation.resultSchemas,
    generationIntentVersions: [GENERATION_INTENT_SCHEMA],
    catalogVersions: generation.catalogs,
    catalogChecksums: generation.catalogChecksums,
    scopes: ALL_COMPANION_SCOPES,
    limits: {
      maxPullBatch: MAX_PULL_BATCH,
      maxPushBatch: MAX_PUSH_BATCH,
      maxRequestBytes: MAX_REQUEST_BYTES,
    },
    capabilities: {
      companionAuthorization: true,
      companionSync: true,
      mobilePublication: false,
      mobileDiscoveryRegistration: false,
      mobileNaming: false,
      fieldEncounterVerification: false,
      reliquarySync: false,
      imageSync: false,
    },
  };
}
