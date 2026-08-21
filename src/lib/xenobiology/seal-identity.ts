import { writeAuditLog } from "@/lib/audit";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";
import { parseIdentityEditorFields } from "@/lib/xenobiology/identity-editor-schema";
import { getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { assertIdentityPayloadSize } from "@/lib/xenobiology/schema";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";
import {
  computeIdentityFingerprint,
  IDENTITY_SCHEMA_V1,
  type IdentityEnvelopeV1,
} from "@/lib/xenobiology/fingerprint";
import { mutateXenobiologyRecordWithSync } from "@/lib/xenobiology/records/mutation-service";
import type { Prisma } from "@/generated/prisma/client";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export type SealedIdentityResult = {
  identitySchemaVersion: string;
  fullFingerprint: string;
  displayFingerprint: string;
  canonicalIdentity: string;
};

export function computeSealedIdentity(
  entityType: XenobiologyEntityType,
  identity: Record<string, unknown>,
): SealedIdentityResult {
  const envelope: IdentityEnvelopeV1 = {
    schema: IDENTITY_SCHEMA_V1,
    entityType,
    identity,
  };
  const fingerprint = computeIdentityFingerprint(envelope);
  return {
    identitySchemaVersion: fingerprint.identitySchemaVersion,
    fullFingerprint: fingerprint.fullFingerprint,
    displayFingerprint: fingerprint.displayFingerprint,
    canonicalIdentity: fingerprint.canonicalIdentity,
  };
}

export async function sealXenobiologyIdentity(input: {
  userId: string;
  recordId: string;
  identityFields: unknown;
}): Promise<SealedIdentityResult> {
  const record = await getMyXenobiologyRecord(input.userId, input.recordId);
  if (!record) {
    throw new XenobiologyServiceError("RECORD_NOT_OWNED", "Record not found.");
  }
  if (record.recordState === "ARCHIVED" || record.deletedAt) {
    throw new XenobiologyServiceError("RECORD_ARCHIVED", "Archived records cannot be sealed.");
  }
  if (record.identityLocked) {
    throw new XenobiologyServiceError(
      "IDENTITY_LOCKED",
      "Identity is locked after Compendium registration. Create a new field record to document a different identity version.",
    );
  }

  const entityType = entityTypeFromPrisma(record.entityType);
  const parsed = parseIdentityEditorFields(entityType, input.identityFields);
  if (!parsed.ok) {
    throw new XenobiologyServiceError("INVALID_IDENTITY", parsed.error);
  }

  try {
    assertNoSecretStructuredKeys(parsed.identity);
    assertIdentityPayloadSize(parsed.identity);
  } catch (error) {
    throw new XenobiologyServiceError(
      error instanceof Error && error.message.includes("Structured field")
        ? "PROHIBITED_SECRET_FIELD"
        : "INVALID_IDENTITY",
      error instanceof Error ? error.message : "Invalid identity payload.",
    );
  }

  const sealed = computeSealedIdentity(entityType, parsed.identity);

  const updated = await mutateXenobiologyRecordWithSync({
    userId: input.userId,
    recordId: record.id,
    operation: "UPDATED",
    data: {
      identitySchemaVersion: sealed.identitySchemaVersion,
      identityPayload: parsed.identity as Prisma.InputJsonValue,
      canonicalIdentity: sealed.canonicalIdentity,
      fullFingerprint: sealed.fullFingerprint,
      displayFingerprint: sealed.displayFingerprint,
      identitySealedAt: new Date(),
    },
  });
  if (!updated) {
    throw new XenobiologyServiceError("RECORD_NOT_OWNED", "Record not found.");
  }

  await writeAuditLog({
    action: "xenobiology.identity.sealed",
    actorId: input.userId,
    metadata: {
      recordId: record.id,
      entityType,
      displayFingerprint: sealed.displayFingerprint,
      result: "sealed",
    },
  });

  return sealed;
}

export async function assertRecordFingerprintMatchesSealed(record: {
  identitySchemaVersion: string | null;
  fullFingerprint: string | null;
  displayFingerprint: string | null;
  identityPayload: unknown;
  entityType: string;
}): Promise<SealedIdentityResult> {
  if (!record.identitySchemaVersion || !record.fullFingerprint || !record.identityPayload) {
    throw new XenobiologyServiceError("IDENTITY_NOT_SEALED", "Identity must be sealed before registration.");
  }

  const entityType = entityTypeFromPrisma(record.entityType as never);
  const sealed = computeSealedIdentity(entityType, record.identityPayload as Record<string, unknown>);

  if (sealed.fullFingerprint !== record.fullFingerprint) {
    throw new XenobiologyServiceError(
      "FINGERPRINT_MISMATCH",
      "Stored fingerprint does not match the sealed identity. Re-seal the identity before registering.",
    );
  }

  return sealed;
}
