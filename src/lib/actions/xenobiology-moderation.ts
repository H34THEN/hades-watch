"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { isModerator } from "@/lib/auth/roles";
import { isXenobiologyServiceError } from "@/lib/xenobiology/errors";
import {
  approveNamingProposal,
  rejectNamingProposal,
  resolveNameReport,
} from "@/lib/xenobiology/naming/moderate-proposal";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | { ok: false; error: string };

async function requireModeratorAction(): Promise<{ id: string } | { error: string }> {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) return { error: "Approval required." };
  if (!isModerator(user.roles)) return { error: "Moderator permission required." };
  return { id: user.id };
}

function revalidateNamingModeration(fullFingerprint?: string) {
  revalidatePath("/admin/xenobiology/naming");
  revalidatePath("/compendium");
  if (fullFingerprint) revalidatePath(`/compendium/specimen/${fullFingerprint}`);
}

export async function approveNamingProposalAction(
  proposalId: string,
  internalModeratorNote?: string,
): Promise<ActionResult> {
  const auth = await requireModeratorAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const result = await approveNamingProposal({
      moderatorId: auth.id,
      proposalId,
      internalModeratorNote,
    });
    revalidateNamingModeration(result.proposal.registryEntry.fullFingerprint);
    return { ok: true };
  } catch (error) {
    if (isXenobiologyServiceError(error)) return { ok: false, error: error.message };
    return { ok: false, error: "Approval failed." };
  }
}

export async function rejectNamingProposalFormAction(
  proposalId: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const auth = await requireModeratorAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const proposal = await prisma.xenobiologyNamingProposal.findUnique({
      where: { id: proposalId },
      include: { registryEntry: { select: { fullFingerprint: true } } },
    });
    await rejectNamingProposal({
      moderatorId: auth.id,
      proposalId,
      rejection: {
        rejectionReason: String(formData.get("rejectionReason") ?? "other"),
        rejectionFeedback: String(formData.get("rejectionFeedback") ?? ""),
        internalModeratorNote: String(formData.get("internalModeratorNote") ?? "") || undefined,
      },
    });
    if (proposal) revalidateNamingModeration(proposal.registryEntry.fullFingerprint);
    return { ok: true };
  } catch (error) {
    if (isXenobiologyServiceError(error)) return { ok: false, error: error.message };
    return { ok: false, error: "Rejection failed." };
  }
}

export async function resolveNameReportAction(reportId: string, status: "Resolved" | "Dismissed"): Promise<ActionResult> {
  const auth = await requireModeratorAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const report = await prisma.moderationReport.findUnique({ where: { id: reportId } });
  if (!report || report.targetType !== "xenobiology_canonical_name") {
    return { ok: false, error: "Report not found." };
  }

  try {
    await resolveNameReport({ moderatorId: auth.id, reportId, status });
    return { ok: true };
  } catch (error) {
    if (isXenobiologyServiceError(error)) return { ok: false, error: error.message };
    return { ok: false, error: "Unable to resolve report." };
  }
}
