import { createHash } from "crypto";
import {
  canonicalizeEnvelope,
  canonicalizeIdentityValue,
  serializeCanonicalJson,
} from "@/lib/xenobiology/fingerprint/canonicalize";
import { fingerprintToDisplayCode } from "@/lib/xenobiology/fingerprint/display-code";
import type {
  FingerprintResult,
  IdentityEnvelopeV1,
  IdentitySchemaVersion,
  RecipeEnvelopeV1,
} from "@/lib/xenobiology/fingerprint/types";
import { IDENTITY_SCHEMA_V1, RECIPE_SCHEMA_V1 } from "@/lib/xenobiology/fingerprint/types";

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

export function computeIdentityFingerprint(envelope: IdentityEnvelopeV1): FingerprintResult {
  if (envelope.schema !== IDENTITY_SCHEMA_V1) {
    throw new Error(`Unsupported identity schema: ${envelope.schema}`);
  }

  const canonical = canonicalizeEnvelope(envelope);
  const canonicalIdentity = serializeCanonicalJson(canonical);
  const fullFingerprint = sha256Hex(canonicalIdentity);
  const displayFingerprint = fingerprintToDisplayCode(fullFingerprint);

  return {
    identitySchemaVersion: IDENTITY_SCHEMA_V1,
    canonicalIdentity,
    fullFingerprint,
    displayFingerprint,
  };
}

export function computeRecipeHash(recipe: RecipeEnvelopeV1): string {
  if (recipe.schema !== RECIPE_SCHEMA_V1) {
    throw new Error(`Unsupported recipe schema: ${recipe.schema}`);
  }

  const canonical = {
    recipe: canonicalizeIdentityValue(recipe.recipe),
    schema: RECIPE_SCHEMA_V1,
  };
  return sha256Hex(serializeCanonicalJson(canonical));
}

export function isValidFullFingerprint(value: string): boolean {
  return /^[0-9a-f]{64}$/.test(value);
}

export function supportedIdentitySchemas(): IdentitySchemaVersion[] {
  return [IDENTITY_SCHEMA_V1];
}
