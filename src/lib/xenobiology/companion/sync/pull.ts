import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { MAX_PULL_BATCH, SYNC_PROTOCOL_VERSION } from "@/lib/xenobiology/companion/constants";
import type { CompanionAuthContext } from "@/lib/xenobiology/companion/require-access-token";
import { decodeSyncCursor, encodeSyncCursor } from "@/lib/xenobiology/companion/sync/cursor";
import {
  toSyncRecordSnapshot,
  toSyncTombstone,
} from "@/lib/xenobiology/companion/sync/record-snapshot";
import { getGenerationManifest } from "@/lib/xenobiology/generation/manifest";

export async function pullCompanionSync(input: {
  auth: CompanionAuthContext;
  cursor?: string | null;
  limit?: number;
}) {
  const limit = Math.min(Math.max(input.limit ?? MAX_PULL_BATCH, 1), MAX_PULL_BATCH);
  const afterSequence = decodeSyncCursor(input.cursor);

  const changes = await prisma.xenobiologySyncChange.findMany({
    where: {
      userId: input.auth.userId,
      ...(afterSequence !== null ? { sequence: { gt: afterSequence } } : {}),
    },
    orderBy: { sequence: "asc" },
    take: limit + 1,
  });

  const hasMore = changes.length > limit;
  const page = hasMore ? changes.slice(0, limit) : changes;
  const recordIds = [...new Set(page.map((change) => change.recordId))];
  const records = recordIds.length
    ? await prisma.xenobiologyRecord.findMany({
        where: { id: { in: recordIds }, ownerId: input.auth.userId },
      })
    : [];
  const recordMap = new Map(records.map((record) => [record.id, record]));

  const payloadChanges = page.map((change) => {
    const record = recordMap.get(change.recordId);
    if (!record) {
      return {
        sequence: change.sequence.toString(),
        operation: change.operation.toLowerCase(),
        serverRecordId: change.recordId,
        revision: change.revision,
        tombstone: toSyncTombstone(change.recordId, change.revision, "deleted"),
      };
    }

    if (change.operation === "DELETED" || record.deletedAt) {
      return {
        sequence: change.sequence.toString(),
        operation: "deleted",
        serverRecordId: change.recordId,
        revision: change.revision,
        tombstone: toSyncTombstone(change.recordId, change.revision, "deleted"),
      };
    }

    if (change.operation === "ARCHIVED" || record.recordState === "ARCHIVED") {
      return {
        sequence: change.sequence.toString(),
        operation: "archived",
        serverRecordId: change.recordId,
        revision: change.revision,
        tombstone: toSyncTombstone(change.recordId, change.revision, "archived"),
      };
    }

    return {
      sequence: change.sequence.toString(),
      operation: change.operation.toLowerCase(),
      serverRecordId: change.recordId,
      revision: change.revision,
      record: toSyncRecordSnapshot(record),
    };
  });

  const nextCursor = page.length ? encodeSyncCursor(page[page.length - 1]!.sequence) : input.cursor ?? null;

  await writeAuditLog({
    action: "xenobiology.companion.sync_pull",
    actorId: input.auth.userId,
    metadata: {
      sessionId: input.auth.sessionId,
      clientId: input.auth.clientId,
      recordCount: payloadChanges.length,
      cursorSequence: afterSequence?.toString() ?? "start",
      result: "ok",
    },
  });

  return {
    syncProtocolVersion: SYNC_PROTOCOL_VERSION,
    changes: payloadChanges,
    nextCursor,
    hasMore,
    serverTime: new Date().toISOString(),
    capabilities: {
      generation: getGenerationManifest(),
    },
  };
}
