"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { ONBOARDING_ROUTE } from "@/lib/mmo/onboarding-steps";
import { prisma } from "@/lib/prisma";

export interface OnboardingActionResult {
  success: boolean;
  error?: string;
}

const ONBOARDING_REVALIDATE_PATHS = [
  ONBOARDING_ROUTE,
  "/mmo",
  "/mmo/play",
  "/dashboard",
  "/profile/dossier/history",
  "/profile/world",
] as const;

function revalidateOnboardingPaths() {
  for (const path of ONBOARDING_REVALIDATE_PATHS) {
    revalidatePath(path);
  }
}

async function markOnboardingStep(
  userId: string,
  stepSlug: string,
  status: "COMPLETE" | "SKIPPED" = "COMPLETE",
): Promise<OnboardingActionResult> {
  await prisma.onboardingProgress.upsert({
    where: { userId_stepSlug: { userId, stepSlug } },
    create: {
      userId,
      stepSlug,
      status,
      completedAt: new Date(),
    },
    update: {
      status,
      completedAt: new Date(),
      updatedAt: new Date(),
    },
  });
  revalidateOnboardingPaths();
  return { success: true };
}

export async function markDossierReviewedAction(): Promise<OnboardingActionResult> {
  const user = await requireAuth();
  return markOnboardingStep(user.id, "review-dossier");
}

export async function markProfileWorldVisitedAction(): Promise<OnboardingActionResult> {
  const user = await requireAuth();
  return markOnboardingStep(user.id, "profile-world");
}

export async function markFieldLogViewedAction(): Promise<OnboardingActionResult> {
  const user = await requireAuth();
  return markOnboardingStep(user.id, "field-log-viewed");
}

export async function skipProfileWorldOnboardingAction(): Promise<OnboardingActionResult> {
  const user = await requireAuth();
  return markOnboardingStep(user.id, "profile-world", "SKIPPED");
}
