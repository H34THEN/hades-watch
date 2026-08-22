import { createHash } from "crypto";
import type { Prisma } from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit";
import {
  discoverySourceToPrisma,
  entityTypeToPrisma,
} from "@/lib/xenobiology/enums";
import { computeSealedIdentity } from "@/lib/xenobiology/seal-identity";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";
import {
  parseGenerationRecipe,
  hashGenerationRecipe,
} from "@/lib/xenobiology/generation/recipe";
import { sanitizeRecordTitle, xenobiologyRecordInputSchema } from "@/lib/xenobiology/schema";
import { prisma } from "@/lib/prisma";
import {
  MAX_CLIENT_MUTATION_ID_LENGTH,
  MAX_CLIENT_RECORD_ID_LENGTH,
  MAX_PUSH_BATCH,
  MUTATION_RECEIPT_TTL_MS,
  SYNC_PROTOCOL_VERSION,
} from "@/lib/xenobiology/companion/constants";
import { hashRequestBody } from "@/lib/xenobiology/companion/crypto";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import type { CompanionAuthContext } from "@/lib/xenobiology/companion/require-access-token";
import {
  mutateXenobiologyRecordWithSync,
} from "@/lib/xenobiology/records/mutation-service";
import { toSyncRecordSnapshot } from "@/lib/xenobiology/companion/sync/record-snapshot";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

type SyncMutation =
  | {
      type: "CREATE_RECORD";
      clientMutationId: string;
      clientRecordId: string;
      record: Record<string, unknown>;
    }
  | {
      type: "UPDATE_RECORD";
      clientMutationId: string;
      serverRecordId: string;
      baseRevision: number;
      record: Record<string, unknown>;
    }
  | {
      type: "ARCHIVE_RECORD";
      clientMutationId: string;
      serverRecordId: string;
      baseRevision: number;
    }
  | {
      type: "RESTORE_RECORD";
      clientMutationId: string;
      serverRecordId: string;
      baseRevision: number;
    }
  | {
      type: "DELETE_RECORD";
      clientMutationId: string;
      serverRecordId: string;
      baseRevision: number;
    };

function validateMutationIds(mutation: SyncMutation) {
  if (
    mutation.clientMutationId.length > MAX_CLIENT_MUTATION_ID_LENGTH ||
    !/^[0-9a-f-]{36}$/i.test(mutation.clientMutationId)
  ) {
    throw new CompanionBridgeError("SYNC_MUTATION_REUSED", "Invalid client mutation ID.", 400);
  }
  if (
    mutation.type === "CREATE_RECORD" &&
    (mutation.clientRecordId.length > MAX_CLIENT_RECORD_ID_LENGTH ||
      !/^[0-9a-f-]{36}$/i.test(mutation.clientRecordId))
  ) {
    throw new CompanionBridgeError("SYNC_CLIENT_RECORD_ID_CONFLICT", "Invalid client record ID.", 400);
  }
}

function guardPayload(payload: unknown) {
  try {
    assertNoSecretStructuredKeys(payload);
  } catch {
    throw new CompanionBridgeError("SYNC_PROHIBITED_FIELD", "Prohibited structured field in sync payload.", 400);
  }
}

function parseCreatePayload(record: Record<string, unknown>) {
  guardPayload(record);
  const parsed = xenobiologyRecordInputSchema.safeParse({
    entityType: record.entityType,
    title: record.workingTitle ?? record.title,
    fieldNotes: record.privateFieldNotes ?? record.fieldNotes ?? "",
    discoverySource: record.discoverySource ?? "workshop",
  });
  if (!parsed.success) {
    throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", parsed.error.issues[0]?.message ?? "Invalid record.", 400);
  }
  if (parsed.data.discoverySource === "field_encounter") {
    throw new CompanionBridgeError("SYNC_RECORD_NOT_FOUND", "Field Encounter records cannot be synced in this phase.", 400);
  }
  return parsed.data;
}

async function verifyIdentityIfPresent(
  entityType: XenobiologyEntityType,
  record: Record<string, unknown>,
) {
  if (!record.identityPayload) return null;
  guardPayload(record.identityPayload);
  const sealed = computeSealedIdentity(entityType, record.identityPayload as Record<string, unknown>);
  if (record.fullFingerprint && record.fullFingerprint !== sealed.fullFingerprint) {
    throw new CompanionBridgeError("SYNC_FINGERPRINT_MISMATCH", "Supplied fingerprint does not match identity.", 409);
  }
  if (record.displayFingerprint && record.displayFingerprint !== sealed.displayFingerprint) {
    throw new CompanionBridgeError("SYNC_FINGERPRINT_MISMATCH", "Supplied display fingerprint does not match identity.", 409);
  }
  return sealed;
}

function parseGenerationFields(record: Record<string, unknown>) {
  if (!record.generationRecipe) return {};
  guardPayload(record.generationRecipe);
  guardPayload(record.generationProvenance ?? null);
  const recipe = parseGenerationRecipe(record.generationRecipe);
  const recipeHash = hashGenerationRecipe(recipe);
  if (record.generationRecipeHash && record.generationRecipeHash !== recipeHash) {
    throw new CompanionBridgeError("SYNC_INVALID_RECIPE", "Generation recipe hash mismatch.", 400);
  }
  return {
    generatorVersion: recipe.generatorVersion,
    generationRecipe: recipe as unknown as Prisma.InputJsonValue,
    generationRecipeHash: recipeHash,
    generationResultSchemaVersion:
      typeof record.generationResultSchemaVersion === "string"
        ? record.generationResultSchemaVersion
        : null,
    generationProvenance: (record.generationProvenance ?? null) as Prisma.InputJsonValue,
    generationProvenanceStatus:
      typeof record.generationProvenanceStatus === "string"
        ? record.generationProvenanceStatus
        : null,
  };
}

async function applyCreate(auth: CompanionAuthContext, mutation: Extract<SyncMutation, { type: "CREATE_RECORD" }>) {
  const existingAlias = await prisma.xenobiologyCompanionRecordAlias.findUnique({
    where: {
      userId_clientRecordId: {
        userId: auth.userId,
        clientRecordId: mutation.clientRecordId,
      },
    },
    include: { record: true },
  });
  if (existingAlias) {
    return {
      status: "ok" as const,
      operation: "CREATE_RECORD",
      serverRecordId: existingAlias.recordId,
      revision: existingAlias.record.syncRevision,
      record: toSyncRecordSnapshot(existingAlias.record),
      idempotent: true,
    };
  }

  const parsed = parseCreatePayload(mutation.record);
  const entityType = parsed.entityType as XenobiologyEntityType;
  const sealed = await verifyIdentityIfPresent(entityType, mutation.record);
  const generation = parseGenerationFields(mutation.record);

  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.xenobiologyRecord.create({
      data: {
        ownerId: auth.userId,
        entityType: entityTypeToPrisma(entityType),
        title: sanitizeRecordTitle(parsed.title),
        fieldNotes: parsed.fieldNotes,
        visibility: "PRIVATE",
        discoverySource: discoverySourceToPrisma(parsed.discoverySource),
        recordState: "ACTIVE",
        syncRevision: 1,
        ...(sealed
          ? {
              identitySchemaVersion: sealed.identitySchemaVersion,
              identityPayload: mutation.record.identityPayload as Prisma.InputJsonValue,
              canonicalIdentity: sealed.canonicalIdentity,
              fullFingerprint: sealed.fullFingerprint,
              displayFingerprint: sealed.displayFingerprint,
              identitySealedAt: new Date(),
            }
          : {}),
        ...generation,
      },
    });
    await tx.xenobiologySyncChange.create({
      data: {
        userId: auth.userId,
        recordId: created.id,
        revision: 1,
        operation: "CREATED",
      },
    });
    await tx.xenobiologyCompanionRecordAlias.create({
      data: {
        userId: auth.userId,
        clientRecordId: mutation.clientRecordId,
        recordId: created.id,
      },
    });
    return created;
  });

  return {
    status: "ok" as const,
    operation: "CREATE_RECORD",
    serverRecordId: record.id,
    revision: record.syncRevision,
    record: toSyncRecordSnapshot(record),
    idempotent: false,
  };
}

async function loadOwnedRecord(userId: string, recordId: string) {
  const record = await prisma.xenobiologyRecord.findFirst({
    where: { id: recordId, ownerId: userId },
  });
  if (!record) {
    throw new CompanionBridgeError("SYNC_RECORD_NOT_FOUND", "Record not found.", 404);
  }
  return record;
}

function assertRevision(current: number, baseRevision: number, record: Prisma.XenobiologyRecordGetPayload<object>) {
  if (current !== baseRevision) {
    throw new CompanionBridgeError("SYNC_CONFLICT", "Revision conflict.", 409, {
      serverRevision: current,
      clientBaseRevision: baseRevision,
      serverRecord: toSyncRecordSnapshot(record),
    });
  }
}

async function applyUpdate(auth: CompanionAuthContext, mutation: Extract<SyncMutation, { type: "UPDATE_RECORD" }>) {
  guardPayload(mutation.record);
  const existing = await loadOwnedRecord(auth.userId, mutation.serverRecordId);
  if (existing.deletedAt) {
    throw new CompanionBridgeError("SYNC_RECORD_NOT_FOUND", "Record not found.", 404);
  }
  assertRevision(existing.syncRevision, mutation.baseRevision, existing);

  if (existing.identityLocked) {
    const identityKeys = ["identityPayload", "fullFingerprint", "displayFingerprint", "canonicalIdentity", "identitySchemaVersion"];
    for (const key of identityKeys) {
      if (key in mutation.record && mutation.record[key] !== undefined) {
        throw new CompanionBridgeError("SYNC_RECORD_LOCKED", "Identity is locked after Compendium registration.", 409);
      }
    }
  } else if (mutation.record.identityPayload) {
    const entityType = existing.entityType;
    const sealed = await verifyIdentityIfPresent(
      (await import("@/lib/xenobiology/enums")).entityTypeFromPrisma(entityType),
      mutation.record,
    );
    if (sealed) {
      mutation.record = {
        ...mutation.record,
        identitySchemaVersion: sealed.identitySchemaVersion,
        canonicalIdentity: sealed.canonicalIdentity,
        fullFingerprint: sealed.fullFingerprint,
        displayFingerprint: sealed.displayFingerprint,
      };
    }
  }

  const title =
    typeof mutation.record.workingTitle === "string"
      ? sanitizeRecordTitle(mutation.record.workingTitle)
      : undefined;
  const fieldNotes =
    typeof mutation.record.privateFieldNotes === "string" ? mutation.record.privateFieldNotes : undefined;
  const generation = mutation.record.generationRecipe ? parseGenerationFields(mutation.record) : {};

  const updated = await mutateXenobiologyRecordWithSync({
    userId: auth.userId,
    recordId: mutation.serverRecordId,
    operation: "UPDATED",
    data: {
      ...(title ? { title } : {}),
      ...(fieldNotes !== undefined ? { fieldNotes } : {}),
      ...generation,
      ...(mutation.record.identityPayload && !existing.identityLocked
        ? {
            identityPayload: mutation.record.identityPayload as Prisma.InputJsonValue,
            identitySchemaVersion:
              typeof mutation.record.identitySchemaVersion === "string"
                ? mutation.record.identitySchemaVersion
                : existing.identitySchemaVersion,
            canonicalIdentity:
              typeof mutation.record.canonicalIdentity === "string"
                ? mutation.record.canonicalIdentity
                : existing.canonicalIdentity,
            fullFingerprint:
              typeof mutation.record.fullFingerprint === "string"
                ? mutation.record.fullFingerprint
                : existing.fullFingerprint,
            displayFingerprint:
              typeof mutation.record.displayFingerprint === "string"
                ? mutation.record.displayFingerprint
                : existing.displayFingerprint,
            identitySealedAt: existing.identitySealedAt ?? new Date(),
          }
        : {}),
    },
  });

  if (!updated) {
    throw new CompanionBridgeError("SYNC_RECORD_NOT_FOUND", "Record not found.", 404);
  }

  return {
    status: "ok" as const,
    operation: "UPDATE_RECORD",
    serverRecordId: updated.id,
    revision: updated.syncRevision,
    record: toSyncRecordSnapshot(updated),
  };
}

async function applyLifecycle(
  auth: CompanionAuthContext,
  mutation: Extract<SyncMutation, { type: "ARCHIVE_RECORD" | "RESTORE_RECORD" | "DELETE_RECORD" }>,
) {
  const existing = await loadOwnedRecord(auth.userId, mutation.serverRecordId);
  assertRevision(existing.syncRevision, mutation.baseRevision, existing);

  if (mutation.type === "ARCHIVE_RECORD") {
    const updated = await mutateXenobiologyRecordWithSync({
      userId: auth.userId,
      recordId: mutation.serverRecordId,
      operation: "ARCHIVED",
      data: { recordState: "ARCHIVED" },
    });
    return {
      status: "ok" as const,
      operation: mutation.type,
      serverRecordId: mutation.serverRecordId,
      revision: updated!.syncRevision,
      tombstone: { operation: "archived", serverRecordId: mutation.serverRecordId, revision: updated!.syncRevision },
    };
  }

  if (mutation.type === "RESTORE_RECORD") {
    const updated = await mutateXenobiologyRecordWithSync({
      userId: auth.userId,
      recordId: mutation.serverRecordId,
      operation: "RESTORED",
      data: { recordState: "ACTIVE", deletedAt: null },
    });
    return {
      status: "ok" as const,
      operation: mutation.type,
      serverRecordId: mutation.serverRecordId,
      revision: updated!.syncRevision,
      record: toSyncRecordSnapshot(updated!),
    };
  }

  const updated = await mutateXenobiologyRecordWithSync({
    userId: auth.userId,
    recordId: mutation.serverRecordId,
    operation: "DELETED",
    data: { deletedAt: new Date(), recordState: "ARCHIVED" },
  });
  return {
    status: "ok" as const,
    operation: mutation.type,
    serverRecordId: mutation.serverRecordId,
    revision: updated!.syncRevision,
    tombstone: { operation: "deleted", serverRecordId: mutation.serverRecordId, revision: updated!.syncRevision },
  };
}

async function applyMutation(auth: CompanionAuthContext, mutation: SyncMutation) {
  validateMutationIds(mutation);
  switch (mutation.type) {
    case "CREATE_RECORD":
      return applyCreate(auth, mutation);
    case "UPDATE_RECORD":
      return applyUpdate(auth, mutation);
    default:
      return applyLifecycle(auth, mutation);
  }
}

export async function pushCompanionSync(input: {
  auth: CompanionAuthContext;
  mutations: SyncMutation[];
}) {
  if (!input.mutations.length || input.mutations.length > MAX_PUSH_BATCH) {
    throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", `Push batch must contain 1-${MAX_PUSH_BATCH} mutations.`, 400);
  }

  const results = [];
  for (const mutation of input.mutations) {
    const requestHash = hashRequestBody(mutation);
    const receipt = await prisma.xenobiologySyncMutationReceipt.findUnique({
      where: {
        sessionId_clientMutationId: {
          sessionId: input.auth.sessionId,
          clientMutationId: mutation.clientMutationId,
        },
      },
    });

    if (receipt) {
      if (receipt.requestHash !== requestHash) {
        throw new CompanionBridgeError("SYNC_MUTATION_REUSED", "Client mutation ID reused with different payload.", 409);
      }
      results.push(receipt.resultJson);
      continue;
    }

    let result: Record<string, unknown>;
    try {
      result = (await applyMutation(input.auth, mutation)) as Record<string, unknown>;
    } catch (error) {
      if (error instanceof CompanionBridgeError && error.code === "SYNC_CONFLICT") {
        await writeAuditLog({
          action: "xenobiology.companion.sync_conflict",
          actorId: input.auth.userId,
          metadata: {
            sessionId: input.auth.sessionId,
            clientId: input.auth.clientId,
            mutationType: mutation.type,
            result: "conflict",
          },
        });
      }
      throw error;
    }

    await prisma.xenobiologySyncMutationReceipt.create({
      data: {
        userId: input.auth.userId,
        sessionId: input.auth.sessionId,
        clientMutationId: mutation.clientMutationId,
        requestHash,
        resultJson: result as Prisma.InputJsonValue,
        expiresAt: new Date(Date.now() + MUTATION_RECEIPT_TTL_MS),
      },
    });
    results.push(result);
  }

  await writeAuditLog({
    action: "xenobiology.companion.sync_push",
    actorId: input.auth.userId,
    metadata: {
      sessionId: input.auth.sessionId,
      clientId: input.auth.clientId,
      mutationCount: input.mutations.length,
      result: "ok",
    },
  });

  return {
    syncProtocolVersion: SYNC_PROTOCOL_VERSION,
    results,
  };
}

export function normalizePushMutations(raw: unknown): SyncMutation[] {
  if (!Array.isArray(raw)) {
    throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", "Mutations must be an array.", 400);
  }
  return raw.map((item) => {
    if (!item || typeof item !== "object") {
      throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", "Invalid mutation payload.", 400);
    }
    const mutation = item as Record<string, unknown>;
    const type = mutation.type;
    if (typeof type !== "string") {
      throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", "Mutation type is required.", 400);
    }
    if (typeof mutation.clientMutationId !== "string") {
      throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", "clientMutationId is required.", 400);
    }
    return mutation as SyncMutation;
  });
}

export function stableMutationHash(mutation: SyncMutation): string {
  return createHash("sha256").update(JSON.stringify(mutation)).digest("hex");
}
