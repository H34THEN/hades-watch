import type { Prisma, XenobiologySyncOperation } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

type RecordCreateData = Omit<
  Prisma.XenobiologyRecordUncheckedCreateInput,
  "syncRevision" | "id" | "createdAt" | "updatedAt"
>;

export async function createXenobiologyRecordWithSync(data: RecordCreateData) {
  return prisma.$transaction(async (tx) => {
    const record = await tx.xenobiologyRecord.create({
      data: {
        ...data,
        syncRevision: 1,
      },
    });
    await tx.xenobiologySyncChange.create({
      data: {
        userId: data.ownerId,
        recordId: record.id,
        revision: 1,
        operation: "CREATED",
      },
    });
    return record;
  });
}

export async function mutateXenobiologyRecordWithSync(input: {
  userId: string;
  recordId: string;
  data: Prisma.XenobiologyRecordUpdateInput;
  operation: XenobiologySyncOperation;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.xenobiologyRecord.findFirst({
      where: { id: input.recordId, ownerId: input.userId, deletedAt: null },
    });
    if (!existing) return null;

    const record = await tx.xenobiologyRecord.update({
      where: { id: input.recordId },
      data: {
        ...input.data,
        syncRevision: { increment: 1 },
      },
    });

    await tx.xenobiologySyncChange.create({
      data: {
        userId: input.userId,
        recordId: record.id,
        revision: record.syncRevision,
        operation: input.operation,
      },
    });

    return record;
  });
}

export async function touchXenobiologyRecordSync(input: {
  userId: string;
  recordId: string;
  operation: XenobiologySyncOperation;
  data?: Prisma.XenobiologyRecordUpdateInput;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.xenobiologyRecord.findFirst({
      where: { id: input.recordId, ownerId: input.userId },
    });
    if (!existing) return null;

    const record = await tx.xenobiologyRecord.update({
      where: { id: input.recordId },
      data: {
        ...(input.data ?? {}),
        syncRevision: { increment: 1 },
      },
    });

    await tx.xenobiologySyncChange.create({
      data: {
        userId: input.userId,
        recordId: record.id,
        revision: record.syncRevision,
        operation: input.operation,
      },
    });

    return record;
  });
}
