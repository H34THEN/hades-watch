"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { isXenobiologyServiceError } from "@/lib/xenobiology/errors";
import { submitNamingProposal, withdrawNamingProposal } from "@/lib/xenobiology/naming/submit-proposal";
import { nameReportInputSchema } from "@/lib/xenobiology/naming/validation";
import { XENO_NAME_REPORT_TARGET } from "@/lib/xenobiology/naming/types";
import { prisma } from "@/lib/prisma";

export type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateNaming(registryEntryId: string, fullFingerprint?: string) {
  revalidatePath("/xenobiology/my-naming-claims");
  revalidatePath(`/xenobiology/discovery/${registryEntryId}/name`);
  revalidatePath("/compendium");
  if (fullFingerprint) revalidatePath(`/compendium/specimen/${fullFingerprint}`);
}

export async function submitNamingProposalFormAction(
  registryEntryId: string,
  _prev: ActionResult<{ proposalId: string; collisionCount: number }> | null,
  formData: FormData,
): Promise<ActionResult<{ proposalId: string; collisionCount: number }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const result = await submitNamingProposal({
      userId: auth.id,
      registryEntryId,
      proposal: {
        commonName: String(formData.get("commonName") ?? ""),
        scientificName: String(formData.get("scientificName") ?? "") || undefined,
        pronunciation: String(formData.get("pronunciation") ?? "") || undefined,
        proposalNote: String(formData.get("proposalNote") ?? "") || undefined,
      },
    });
    const entry = await prisma.xenobiologyRegistryEntry.findUnique({
      where: { id: registryEntryId },
      select: { fullFingerprint: true },
    });
    revalidateNaming(registryEntryId, entry?.fullFingerprint);
    return {
      ok: true,
      data: { proposalId: result.proposal.id, collisionCount: result.collisions.length },
    };
  } catch (error) {
    if (isXenobiologyServiceError(error)) return { ok: false, error: error.message };
    return { ok: false, error: "Unable to submit naming proposal." };
  }
}

export async function withdrawNamingProposalAction(proposalId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const proposal = await prisma.xenobiologyNamingProposal.findUnique({
      where: { id: proposalId },
      select: { registryEntryId: true, registryEntry: { select: { fullFingerprint: true } } },
    });
    await withdrawNamingProposal({ userId: auth.id, proposalId });
    if (proposal) revalidateNaming(proposal.registryEntryId, proposal.registryEntry.fullFingerprint);
    return { ok: true };
  } catch (error) {
    if (isXenobiologyServiceError(error)) return { ok: false, error: error.message };
    return { ok: false, error: "Unable to withdraw proposal." };
  }
}

export async function reportCanonicalNameAction(input: {
  registryEntryId: string;
  category: string;
  details: string;
}): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const parsed = nameReportInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid report." };
  }

  const registry = await prisma.xenobiologyRegistryEntry.findUnique({
    where: { id: input.registryEntryId },
    select: { canonicalCommonName: true },
  });
  if (!registry?.canonicalCommonName) {
    return { ok: false, error: "This identity has no approved canonical name to report." };
  }

  await prisma.moderationReport.create({
    data: {
      reporterId: auth.id,
      targetType: XENO_NAME_REPORT_TARGET,
      targetId: input.registryEntryId,
      reason: `[${parsed.data.category}] ${parsed.data.details}`,
      status: "Open",
    },
  });

  await writeAuditLog({
    action: "xenobiology.naming.reported",
    actorId: auth.id,
    metadata: {
      registryEntryId: input.registryEntryId,
      result: "reported",
    },
  });

  return { ok: true };
}
