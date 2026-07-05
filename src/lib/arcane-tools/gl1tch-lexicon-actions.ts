"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { requireAdminUser } from "@/lib/auth/guards";
import { slugifyTerm } from "@/lib/arcane-tools/gl1tch-lexicon-types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateLexicon() {
  for (const p of [
    "/arcane-tools/gl1tch-lexicon",
    "/arcane-tools/gl1tch-lexicon/timeline",
    "/arcane-tools/gl1tch-lexicon/my-submissions",
    "/admin/gl1tch-lexicon",
    "/admin/archivist",
  ]) {
    revalidatePath(p);
  }
}

export type GlitchSubmissionInput = {
  submittedTerm: string;
  suggestedMeaning: string;
  category?: string;
  variants?: string[];
  contextNote?: string;
  whyItMatters?: string;
  safetyConcern?: string;
  consentToReview: boolean;
};

export async function submitGlitchLexiconTerm(
  input: GlitchSubmissionInput,
): Promise<ActionResult<{ submissionId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.consentToReview) {
    return { ok: false, error: "Review consent is required to submit." };
  }
  if (!input.submittedTerm.trim() || !input.suggestedMeaning.trim()) {
    return { ok: false, error: "Term and meaning are required." };
  }

  const row = await prisma.glitchLexiconSubmission.create({
    data: {
      userId: auth.id,
      submittedTerm: input.submittedTerm.trim(),
      suggestedMeaning: input.suggestedMeaning.trim(),
      category: input.category?.trim() || null,
      variants: input.variants?.length ? input.variants : undefined,
      contextNote: input.contextNote?.trim() || null,
      whyItMatters: input.whyItMatters?.trim() || null,
      safetyConcern: input.safetyConcern?.trim() || null,
      consentToReview: true,
      status: "pending",
    },
  });

  revalidateLexicon();
  return { ok: true, data: { submissionId: row.id } };
}

export async function reviewGlitchSubmission(
  submissionId: string,
  action: "approve" | "reject" | "needs_revision",
  reviewNote?: string,
  riskLevel: string = "contextual",
): Promise<ActionResult<{ termSlug?: string }>> {
  const auth = await requireAdminUser();
  if (!auth.ok) return { ok: false, error: "Owner or Admin clearance required." };

  const submission = await prisma.glitchLexiconSubmission.findUnique({
    where: { id: submissionId },
  });
  if (!submission || submission.status !== "pending") {
    return { ok: false, error: "Submission not found or already reviewed." };
  }

  if (action === "reject") {
    await prisma.glitchLexiconSubmission.update({
      where: { id: submissionId },
      data: {
        status: "rejected",
        reviewNote: reviewNote?.trim() || null,
        reviewedById: auth.user.id,
        reviewedAt: new Date(),
      },
    });
    revalidateLexicon();
    return { ok: true };
  }

  if (action === "needs_revision") {
    await prisma.glitchLexiconSubmission.update({
      where: { id: submissionId },
      data: {
        status: "needs_revision",
        reviewNote: reviewNote?.trim() || null,
        reviewedById: auth.user.id,
        reviewedAt: new Date(),
      },
    });
    revalidateLexicon();
    return { ok: true };
  }

  const slug = slugifyTerm(submission.submittedTerm);
  const existing = await prisma.glitchLexiconTerm.findUnique({ where: { slug } });

  let termId: string;
  if (existing) {
    termId = existing.id;
    await prisma.glitchLexiconTerm.update({
      where: { id: existing.id },
      data: {
        longDefinition: submission.suggestedMeaning,
        usageNote: submission.contextNote,
        safetyNote: submission.safetyConcern,
      },
    });
    await prisma.glitchLexiconChange.create({
      data: {
        termId: existing.id,
        changeType: "meaning_shift",
        summary: `Community submission merged into existing signal "${existing.term}".`,
        context: submission.whyItMatters,
        sourceNote: `submission:${submissionId}`,
      },
    });
  } else {
    const term = await prisma.glitchLexiconTerm.create({
      data: {
        slug,
        term: submission.submittedTerm.trim(),
        normalizedTerm: submission.submittedTerm.toLowerCase(),
        displayTerm: submission.submittedTerm.trim(),
        shortDefinition: submission.suggestedMeaning.slice(0, 280),
        longDefinition: submission.suggestedMeaning,
        category: submission.category ?? "social-graph-and-boundary-signals",
        variants: submission.variants ?? [],
        riskLevel,
        safetyNote: submission.safetyConcern,
        usageNote: submission.contextNote,
        status: "active",
        sourceType: "submission",
      },
    });
    termId = term.id;
    await prisma.glitchLexiconChange.create({
      data: {
        termId: term.id,
        changeType: "new_term",
        summary: `Approved community submission for "${term.term}".`,
        context: submission.whyItMatters,
        sourceNote: `submission:${submissionId}`,
      },
    });
  }

  await prisma.glitchLexiconSubmission.update({
    where: { id: submissionId },
    data: {
      status: existing ? "merged" : "approved",
      reviewNote: reviewNote?.trim() || null,
      reviewedById: auth.user.id,
      reviewedAt: new Date(),
      mergedTermId: termId,
    },
  });

  revalidateLexicon();
  revalidatePath(`/arcane-tools/gl1tch-lexicon/terms/${slug}`);
  return { ok: true, data: { termSlug: slug } };
}
