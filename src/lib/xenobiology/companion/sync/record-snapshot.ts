import {
  discoverySourceFromPrisma,
  entityTypeFromPrisma,
  visibilityFromPrisma,
} from "@/lib/xenobiology/enums";
import { SYNC_RECORD_SCHEMA } from "@/lib/xenobiology/companion/constants";
import type { XenobiologyRecord } from "@/generated/prisma/client";

export type SyncRecordSnapshotV1 = {
  schema: typeof SYNC_RECORD_SCHEMA;
  serverRecordId: string;
  entityType: ReturnType<typeof entityTypeFromPrisma>;
  workingTitle: string;
  privateFieldNotes: string;
  visibility: ReturnType<typeof visibilityFromPrisma>;
  recordState: "draft" | "active" | "archived";
  discoverySource: ReturnType<typeof discoverySourceFromPrisma>;
  identitySchemaVersion: string | null;
  identityPayload: unknown;
  canonicalIdentity: string | null;
  fullFingerprint: string | null;
  displayFingerprint: string | null;
  identityLockedAt: string | null;
  generatorVersion: string | null;
  generationRecipe: unknown;
  generationRecipeHash: string | null;
  generationResultSchemaVersion: string | null;
  generationProvenance: unknown;
  generationProvenanceStatus: string | null;
  createdAt: string;
  updatedAt: string;
  syncRevision: number;
};

function recordStateFromPrisma(state: string, deletedAt: Date | null): SyncRecordSnapshotV1["recordState"] {
  if (deletedAt) return "archived";
  if (state === "ARCHIVED") return "archived";
  if (state === "DRAFT") return "draft";
  return "active";
}

export function toSyncRecordSnapshot(record: XenobiologyRecord): SyncRecordSnapshotV1 {
  return {
    schema: SYNC_RECORD_SCHEMA,
    serverRecordId: record.id,
    entityType: entityTypeFromPrisma(record.entityType),
    workingTitle: record.title,
    privateFieldNotes: record.fieldNotes,
    visibility: visibilityFromPrisma(record.visibility),
    recordState: recordStateFromPrisma(record.recordState, record.deletedAt),
    discoverySource: discoverySourceFromPrisma(record.discoverySource),
    identitySchemaVersion: record.identitySchemaVersion,
    identityPayload: record.identityPayload,
    canonicalIdentity: record.canonicalIdentity,
    fullFingerprint: record.fullFingerprint,
    displayFingerprint: record.displayFingerprint,
    identityLockedAt: record.identitySealedAt?.toISOString() ?? null,
    generatorVersion: record.generatorVersion,
    generationRecipe: record.generationRecipe,
    generationRecipeHash: record.generationRecipeHash,
    generationResultSchemaVersion: record.generationResultSchemaVersion,
    generationProvenance: record.generationProvenance,
    generationProvenanceStatus: record.generationProvenanceStatus,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    syncRevision: record.syncRevision,
  };
}

export function toSyncTombstone(recordId: string, revision: number, operation: "deleted" | "archived") {
  return {
    operation,
    serverRecordId: recordId,
    revision,
  };
}
