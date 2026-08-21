import type { XenobiologyRecord } from "@/generated/prisma/client";
import {
  discoverySourceFromPrisma,
  entityTypeFromPrisma,
  visibilityFromPrisma,
} from "@/lib/xenobiology/enums";
import { prisma } from "@/lib/prisma";

export type XenobiologyRecordSummary = {
  id: string;
  entityType: ReturnType<typeof entityTypeFromPrisma>;
  title: string;
  discoverySource: ReturnType<typeof discoverySourceFromPrisma>;
  visibility: ReturnType<typeof visibilityFromPrisma>;
  displayFingerprint: string | null;
  recordState: string;
  updatedAt: Date;
};

function toSummary(record: XenobiologyRecord): XenobiologyRecordSummary {
  return {
    id: record.id,
    entityType: entityTypeFromPrisma(record.entityType),
    title: record.title,
    discoverySource: discoverySourceFromPrisma(record.discoverySource),
    visibility: visibilityFromPrisma(record.visibility),
    displayFingerprint: record.displayFingerprint,
    recordState: record.recordState,
    updatedAt: record.updatedAt,
  };
}

export async function listMyXenobiologyRecords(userId: string): Promise<XenobiologyRecordSummary[]> {
  const records = await prisma.xenobiologyRecord.findMany({
    where: {
      ownerId: userId,
      deletedAt: null,
      recordState: { not: "ARCHIVED" },
    },
    orderBy: { updatedAt: "desc" },
  });
  return records.map(toSummary);
}

export async function getMyXenobiologyRecord(
  userId: string,
  recordId: string,
): Promise<XenobiologyRecord | null> {
  return prisma.xenobiologyRecord.findFirst({
    where: {
      id: recordId,
      ownerId: userId,
      deletedAt: null,
    },
  });
}

export async function countMyActiveXenobiologyRecords(userId: string): Promise<number> {
  return prisma.xenobiologyRecord.count({
    where: {
      ownerId: userId,
      deletedAt: null,
      recordState: { not: "ARCHIVED" },
    },
  });
}
