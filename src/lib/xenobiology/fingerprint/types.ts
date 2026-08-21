import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export const IDENTITY_SCHEMA_V1 = "xenobiology.identity.v1" as const;
export const RECIPE_SCHEMA_V1 = "xenobiology.recipe.v1" as const;

export type IdentitySchemaVersion = typeof IDENTITY_SCHEMA_V1;

export interface IdentityEnvelopeV1 {
  schema: IdentitySchemaVersion;
  entityType: XenobiologyEntityType;
  identity: Record<string, unknown>;
}

export interface RecipeEnvelopeV1 {
  schema: typeof RECIPE_SCHEMA_V1;
  recipe: Record<string, unknown>;
}

export interface FingerprintResult {
  identitySchemaVersion: IdentitySchemaVersion;
  canonicalIdentity: string;
  fullFingerprint: string;
  displayFingerprint: string;
}

export interface CanonicalizeOptions {
  /** Identity object keys whose array values are unordered sets. */
  unorderedArrayKeys?: ReadonlySet<string>;
}
