"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { writeAuditLog } from "@/lib/audit";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import {
  discoverySourceToPrisma,
  entityTypeToPrisma,
} from "@/lib/xenobiology/enums";
import { isXenobiologyServiceError } from "@/lib/xenobiology/errors";
import {
  registerDiscovery,
  withdrawXenobiologyPublication,
  type DiscoveryRegistrationResult,
} from "@/lib/xenobiology/discovery/register-discovery";
import {
  parseIdentityEditorFields,
  parseLineageInput,
  parseTraitInput,
} from "@/lib/xenobiology/identity-editor-schema";
import { getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { sealXenobiologyIdentity } from "@/lib/xenobiology/seal-identity";
import {
  sanitizeRecordTitle,
  xenobiologyRecordInputSchema,
} from "@/lib/xenobiology/schema";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import { prisma } from "@/lib/prisma";
import { createXenobiologyRecordWithSync, mutateXenobiologyRecordWithSync } from "@/lib/xenobiology/records/mutation-service";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

export type { ActionResult, DiscoveryRegistrationResult };

const XENO_PATHS = ["/xenobiology", "/xenobiology/new", "/xenobiology/my-records"];
const COMPENDIUM_PATHS = ["/compendium"];

function revalidateXenobiology(recordId?: string) {
  for (const path of XENO_PATHS) revalidatePath(path);
  for (const path of COMPENDIUM_PATHS) revalidatePath(path);
  if (recordId) {
    revalidatePath(`/xenobiology/record/${recordId}`);
    revalidatePath(`/xenobiology/record/${recordId}/publish`);
  }
}

function formDataToIdentityFields(entityType: ReturnType<typeof entityTypeFromPrisma>, formData: FormData) {
  const traits = parseTraitInput(String(formData.get("traits") ?? ""));
  const habitatMarkers = parseTraitInput(String(formData.get("habitatMarkers") ?? ""));
  const producers = parseTraitInput(String(formData.get("producers") ?? ""));
  const links = parseTraitInput(String(formData.get("links") ?? ""));
  const interactionMarkers = parseTraitInput(String(formData.get("interactionMarkers") ?? ""));
  const lineage = parseLineageInput(String(formData.get("lineage") ?? ""));

  const base = {
    entityKey: String(formData.get("entityKey") ?? formData.get("worldKey") ?? formData.get("cladeKey") ?? ""),
    bodyPlan: String(formData.get("bodyPlan") ?? ""),
    metabolism: String(formData.get("metabolism") ?? ""),
    primaryProduction: String(formData.get("primaryProduction") ?? ""),
    morphology: String(formData.get("morphology") ?? ""),
    substrate: String(formData.get("substrate") ?? ""),
    atmosphere: String(formData.get("atmosphere") ?? ""),
    energyFlow: String(formData.get("energyFlow") ?? ""),
    starClass: String(formData.get("starClass") ?? ""),
    geology: String(formData.get("geology") ?? ""),
    biosphere: String(formData.get("biosphere") ?? ""),
    environmentKey: String(formData.get("environmentKey") ?? ""),
    worldKey: String(formData.get("worldKey") ?? ""),
    cladeKey: String(formData.get("cladeKey") ?? ""),
    traits: traits.length ? traits : undefined,
    habitatMarkers: habitatMarkers.length ? habitatMarkers : undefined,
    producers: producers.length ? producers : undefined,
    links: links.length ? links : undefined,
    interactionMarkers: interactionMarkers.length ? interactionMarkers : undefined,
    lineage: lineage.length ? lineage : undefined,
    bodyLength:
      formData.get("bodyLengthValue") && formData.get("bodyLengthUnit")
        ? {
            value: String(formData.get("bodyLengthValue")),
            unit: String(formData.get("bodyLengthUnit")),
          }
        : undefined,
  };

  return parseIdentityEditorFields(entityType, base);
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

  const record = await createXenobiologyRecordWithSync({
    ownerId: auth.id,
    entityType: entityTypeToPrisma(parsed.data.entityType),
    title: sanitizeRecordTitle(parsed.data.title),
    fieldNotes: parsed.data.fieldNotes,
    visibility: "PRIVATE",
    discoverySource: discoverySourceToPrisma(parsed.data.discoverySource),
    recordState: "ACTIVE",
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

  const updated = await mutateXenobiologyRecordWithSync({
    userId: auth.id,
    recordId,
    operation: "UPDATED",
    data: {
      title: sanitizeRecordTitle(parsed.data.title),
      fieldNotes: parsed.data.fieldNotes ?? "",
      visibility: "PRIVATE",
    },
  });
  if (!updated) return { ok: false, error: "Record not found." };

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

export async function sealXenobiologyIdentityFormAction(
  recordId: string,
  _prev: ActionResult<{ displayFingerprint: string; fullFingerprint: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ displayFingerprint: string; fullFingerprint: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const record = await getMyXenobiologyRecord(auth.id, recordId);
  if (!record) return { ok: false, error: "Record not found." };

  const entityType = entityTypeFromPrisma(record.entityType);
  const parsedFields = formDataToIdentityFields(entityType, formData);
  if (!parsedFields.ok) return { ok: false, error: parsedFields.error };

  try {
    const sealed = await sealXenobiologyIdentity({
      userId: auth.id,
      recordId,
      identityFields: parsedFields.fields,
    });
    revalidateXenobiology(recordId);
    return {
      ok: true,
      data: {
        displayFingerprint: sealed.displayFingerprint,
        fullFingerprint: sealed.fullFingerprint,
      },
    };
  } catch (error) {
    if (isXenobiologyServiceError(error)) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Unable to seal identity." };
  }
}

export async function registerXenobiologyDiscoveryFormAction(
  recordId: string,
  _prev: ActionResult<DiscoveryRegistrationResult> | null,
  formData: FormData,
): Promise<ActionResult<DiscoveryRegistrationResult>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const record = await getMyXenobiologyRecord(auth.id, recordId);
  if (!record?.fullFingerprint) {
    return { ok: false, error: "Identity must be sealed before publication." };
  }

  const publicationConsent = formData.get("publicationConsent") === "on";
  const attributionConsent = formData.get("attributionConsent") === "on";

  try {
    const result = await registerDiscovery({
      userId: auth.id,
      recordId,
      idempotencyKey: String(formData.get("idempotencyKey") ?? randomUUID()),
      fullFingerprint: record.fullFingerprint,
      publication: {
        publicTitle: String(formData.get("publicTitle") ?? ""),
        publicSummary: String(formData.get("publicSummary") ?? "") || undefined,
        publicFieldNote: String(formData.get("publicFieldNote") ?? "") || undefined,
        publicationConsent: publicationConsent ? true : (false as never),
        attributionConsent: attributionConsent ? true : (false as never),
      },
    });
    revalidateXenobiology(recordId);
    revalidatePath(`/compendium/specimen/${record.fullFingerprint}`);
    return { ok: true, data: result };
  } catch (error) {
    if (isXenobiologyServiceError(error)) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Registration failed." };
  }
}

export async function withdrawXenobiologyPublicationAction(recordId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    await withdrawXenobiologyPublication({ userId: auth.id, recordId });
    revalidateXenobiology(recordId);
    return { ok: true };
  } catch (error) {
    if (isXenobiologyServiceError(error)) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Withdrawal failed." };
  }
}

export async function archiveXenobiologyRecordAction(recordId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getMyXenobiologyRecord(auth.id, recordId);
  if (!existing) return { ok: false, error: "Record not found." };

  const updated = await mutateXenobiologyRecordWithSync({
    userId: auth.id,
    recordId,
    operation: "ARCHIVED",
    data: { recordState: "ARCHIVED" },
  });
  if (!updated) return { ok: false, error: "Record not found." };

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

  const updated = await mutateXenobiologyRecordWithSync({
    userId: auth.id,
    recordId,
    operation: "DELETED",
    data: { deletedAt: new Date(), recordState: "ARCHIVED" },
  });
  if (!updated) return { ok: false, error: "Record not found." };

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
