import type { XenobiologySyncOperation } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function appendSyncChange(input: {
  userId: string;
  recordId: string;
  revision: number;
  operation: XenobiologySyncOperation;
}) {
  return prisma.xenobiologySyncChange.create({
    data: {
      userId: input.userId,
      recordId: input.recordId,
      revision: input.revision,
      operation: input.operation,
    },
  });
}

export async function incrementRecordRevision(
  recordId: string,
  operation: XenobiologySyncOperation,
  userId: string,
) {
  const updated = await prisma.xenobiologyRecord.update({
    where: { id: recordId },
    data: { syncRevision: { increment: 1 } },
    select: { syncRevision: true },
  });
  await appendSyncChange({
    userId,
    recordId,
    revision: updated.syncRevision,
    operation,
  });
  return updated.syncRevision;
}
