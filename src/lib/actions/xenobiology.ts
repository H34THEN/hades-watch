"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import {
  discoverySourceToPrisma,
  entityTypeToPrisma,
} from "@/lib/xenobiology/enums";
import { getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import {
  sanitizeRecordTitle,
  xenobiologyRecordInputSchema,
} from "@/lib/xenobiology/schema";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

export type { ActionResult };

const XENO_PATHS = ["/xenobiology", "/xenobiology/new", "/xenobiology/my-records"];

function revalidateXenobiology(recordId?: string) {
  for (const path of XENO_PATHS) revalidatePath(path);
  if (recordId) revalidatePath(`/xenobiology/record/${recordId}`);
}

export async function createXenobiologyRecordFormAction(
  _prev: ActionResult<{ recordId: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ recordId: string }>> {
  return createXenobiologyRecordAction({
    entityType: String(formData.get("entityType") ?? ""),
    title: String(formData.get("title") ?? ""),
    fieldNotes: String(formData.get("fieldNotes") ?? ""),
    discoverySource: String(formData.get("discoverySource") ?? "workshop"),
  });
}

export async function createXenobiologyRecordAction(input: {
  entityType: string;
  title: string;
  fieldNotes?: string;
  discoverySource?: string;
}): Promise<ActionResult<{ recordId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const parsed = xenobiologyRecordInputSchema.safeParse({
    entityType: input.entityType,
    title: input.title,
    fieldNotes: input.fieldNotes ?? "",
    discoverySource: input.discoverySource ?? "workshop",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid record." };
  }

  if (parsed.data.discoverySource === "field_encounter") {
    return { ok: false, error: "Field Encounter records cannot be self-certified in this phase." };
  }

  const record = await prisma.xenobiologyRecord.create({
    data: {
      ownerId: auth.id,
      entityType: entityTypeToPrisma(parsed.data.entityType),
      title: sanitizeRecordTitle(parsed.data.title),
      fieldNotes: parsed.data.fieldNotes,
      visibility: "PRIVATE",
      discoverySource: discoverySourceToPrisma(parsed.data.discoverySource),
      recordState: "ACTIVE",
    },
  });

  await writeAuditLog({
    action: "xenobiology.record.created",
    actorId: auth.id,
    metadata: {
      recordId: record.id,
      entityType: parsed.data.entityType,
      result: "created",
    },
  });

  revalidateXenobiology(record.id);
  return { ok: true, data: { recordId: record.id } };
}

export async function updateXenobiologyRecordFormAction(
  recordId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return updateXenobiologyRecordAction(recordId, {
    title: String(formData.get("title") ?? ""),
    fieldNotes: String(formData.get("fieldNotes") ?? ""),
  });
}

export async function updateXenobiologyRecordAction(
  recordId: string,
  input: {
    title: string;
    fieldNotes?: string;
  },
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getMyXenobiologyRecord(auth.id, recordId);
  if (!existing) return { ok: false, error: "Record not found." };

  const parsed = xenobiologyRecordInputSchema
    .pick({ title: true, fieldNotes: true })
    .safeParse({
      title: input.title,
      fieldNotes: input.fieldNotes ?? "",
    });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid record." };
  }

  if (existing.visibility !== "PRIVATE") {
    return { ok: false, error: "Only private records can be edited in this phase." };
  }

  await prisma.xenobiologyRecord.update({
    where: { id: recordId },
    data: {
      title: sanitizeRecordTitle(parsed.data.title),
      fieldNotes: parsed.data.fieldNotes ?? "",
      visibility: "PRIVATE",
    },
  });

  await writeAuditLog({
    action: "xenobiology.record.updated",
    actorId: auth.id,
    metadata: {
      recordId,
      entityType: existing.entityType,
      result: "updated",
    },
  });

  revalidateXenobiology(recordId);
  return { ok: true };
}

export async function archiveXenobiologyRecordAction(recordId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getMyXenobiologyRecord(auth.id, recordId);
  if (!existing) return { ok: false, error: "Record not found." };

  await prisma.xenobiologyRecord.update({
    where: { id: recordId },
    data: { recordState: "ARCHIVED" },
  });

  await writeAuditLog({
    action: "xenobiology.record.archived",
    actorId: auth.id,
    metadata: {
      recordId,
      entityType: existing.entityType,
      result: "archived",
    },
  });

  revalidateXenobiology(recordId);
  return { ok: true };
}

export async function deleteXenobiologyRecordAction(recordId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getMyXenobiologyRecord(auth.id, recordId);
  if (!existing) return { ok: false, error: "Record not found." };

  await prisma.xenobiologyRecord.update({
    where: { id: recordId },
    data: { deletedAt: new Date(), recordState: "ARCHIVED" },
  });

  await writeAuditLog({
    action: "xenobiology.record.deleted",
    actorId: auth.id,
    metadata: {
      recordId,
      entityType: existing.entityType,
      result: "deleted",
    },
  });

  revalidateXenobiology(recordId);
  return { ok: true };
}
