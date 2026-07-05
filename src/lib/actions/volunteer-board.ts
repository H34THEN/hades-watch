"use server";

import { revalidatePath } from "next/cache";
import type {
  VolunteerListingCategory,
  VolunteerListingType,
  VolunteerListingVisibility,
  VolunteerLocationMode,
  VolunteerContactMode,
  VolunteerUrgencyLevel,
  VolunteerListingResponseStatus,
} from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit";
import { getApprovedUserForAction, getModeratorUserForAction, requireAuth } from "@/lib/auth/session";
import { stripCommunityText, validateOptionalUrl } from "@/lib/community/sanitize";
import { prisma } from "@/lib/prisma";
import { buildCompletionFeedback } from "@/lib/rewards/reward-grant-types";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import { slugify } from "@/lib/slug";
import { listingRequiresReview, volunteerContentSafetyCheck } from "@/lib/volunteer/safety";
import { z } from "zod";

export type VolunteerBoardActionResult =
  | { success: true; slug?: string; threadId?: string; feedback?: CompletionFeedback }
  | { success: false; error: string };

const VOLUNTEER_PATHS = [
  "/community/volunteer",
  "/community/volunteer/my-signals",
  "/community/volunteer/messages",
  "/admin/archivist",
  "/mmo/field-log",
  "/profile/dossier/history",
] as const;

function revalidateVolunteerPaths(extra: string[] = []) {
  for (const path of [...VOLUNTEER_PATHS, ...extra]) {
    revalidatePath(path);
  }
}

async function getPlayerLabel(userId: string): Promise<string> {
  const character = await prisma.character.findUnique({
    where: { userId },
    select: { callsign: true },
  });
  if (character?.callsign) return character.callsign;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  return user?.name ?? "An operative";
}

async function createVolunteerFieldLog(
  userId: string,
  message: string,
  visibility: "private" | "approved_users" = "private",
) {
  const character = await prisma.character.findUnique({
    where: { userId },
    select: { id: true },
  });
  await prisma.mmoFieldLog.create({
    data: {
      userId,
      characterId: character?.id ?? null,
      message,
      visibility,
      status: "ACTIVE",
    },
  });
}

const listingBaseSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(20).max(8000),
  category: z.enum([
    "DOCUMENTATION",
    "ACCESSIBILITY",
    "DESIGN",
    "ART_ASSETS",
    "DEVELOPMENT",
    "MODERATION_SUPPORT",
    "LORE_WORLDBUILDING",
    "COMMUNITY_WELCOME",
    "TESTING_QA",
    "TRANSLATION",
    "SELF_HOSTING_HELP",
    "MUTUAL_AID_EDUCATION",
    "EVENT_SUPPORT",
    "PROFILE_THEME_HELP",
  ]),
  skills: z.string().max(1000).optional(),
  availability: z.string().max(500).optional(),
  timeEstimate: z.string().max(64).optional(),
  locationMode: z.enum(["ONLINE", "REMOTE", "LOCAL_UNSPECIFIED", "HYBRID_UNSPECIFIED"]),
  boundaries: z.string().max(2000).optional(),
  visibility: z.enum(["PRIVATE", "APPROVED_USERS", "PUBLIC", "GUILD_ONLY"]),
  contactMode: z.enum(["NO_CONTACT", "PLATFORM_REPLIES", "MESSAGE_THREAD_AFTER_ACCEPTANCE"]),
  safeExternalUrl: z.string().max(2048).optional(),
  consentRelay: z.literal("on").optional(),
});

async function createListingInternal(
  listingType: VolunteerListingType,
  formData: FormData,
  urgencyLevel?: VolunteerUrgencyLevel,
): Promise<VolunteerBoardActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const saveDraft = formData.get("saveDraft") === "on";

  const parsed = listingBaseSchema.safeParse({
    title: stripCommunityText(String(formData.get("title") ?? ""), 120),
    description: stripCommunityText(String(formData.get("description") ?? ""), 8000),
    category: formData.get("category"),
    skills: formData.get("skills") || undefined,
    availability: formData.get("availability") || undefined,
    timeEstimate: formData.get("timeEstimate") || undefined,
    locationMode: formData.get("locationMode"),
    boundaries: formData.get("boundaries") || undefined,
    visibility: formData.get("visibility"),
    contactMode: formData.get("contactMode"),
    safeExternalUrl: formData.get("safeExternalUrl") || undefined,
    consentRelay: formData.get("consentRelay") === "on" ? "on" : undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid listing." };
  }

  if (!parsed.data.consentRelay) {
    return { success: false, error: "Consent to safe contact relay is required." };
  }

  const combined = `${parsed.data.title} ${parsed.data.description} ${parsed.data.skills ?? ""} ${parsed.data.boundaries ?? ""}`;
  const safety = volunteerContentSafetyCheck(combined);
  if (safety) return { success: false, error: safety };

  let safeUrl: string | null = null;
  if (parsed.data.safeExternalUrl) {
    const urlCheck = validateOptionalUrl(parsed.data.safeExternalUrl);
    if (!urlCheck.ok) return { success: false, error: urlCheck.error };
    safeUrl = urlCheck.url;
  }

  const isDraft = saveDraft || parsed.data.visibility === "PRIVATE";
  const needsReview = !isDraft && listingRequiresReview({
    visibility: parsed.data.visibility,
    safeExternalUrl: safeUrl,
    listingType,
    locationMode: parsed.data.locationMode,
  });

  const baseSlug = slugify(parsed.data.title) || "signal";
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const listing = await prisma.volunteerListing.create({
    data: {
      creatorUserId: auth.id,
      title: parsed.data.title,
      slug,
      listingType,
      category: parsed.data.category as VolunteerListingCategory,
      description: parsed.data.description,
      skills: parsed.data.skills?.trim() || null,
      availability: parsed.data.availability?.trim() || null,
      timeEstimate: parsed.data.timeEstimate?.trim() || null,
      locationMode: parsed.data.locationMode as VolunteerLocationMode,
      boundaries: parsed.data.boundaries?.trim() || null,
      visibility: parsed.data.visibility as VolunteerListingVisibility,
      contactMode: parsed.data.contactMode as VolunteerContactMode,
      urgencyLevel: urgencyLevel ?? null,
      safeExternalUrl: safeUrl,
      consentRelay: true,
      status: isDraft ? "DRAFT" : needsReview ? "PENDING_REVIEW" : "ACTIVE",
      reviewStatus: isDraft ? "DRAFT" : needsReview ? "PENDING" : "APPROVED",
    },
  });

  const player = await getPlayerLabel(auth.id);
  const logMessage =
    listingType === "OFFER"
      ? `${player} offered skills to the Volunteer Board.`
      : `${player} filed a volunteer help signal.`;
  await createVolunteerFieldLog(auth.id, logMessage, needsReview ? "private" : "approved_users");

  await writeAuditLog({
    action: "volunteer.listing.create",
    actorId: auth.id,
    targetType: "VolunteerListing",
    targetId: listing.id,
    metadata: { slug, listingType, reviewStatus: listing.reviewStatus },
  });

  revalidateVolunteerPaths([`/community/volunteer/listings/${slug}`]);

  return {
    success: true,
    slug,
    feedback: buildCompletionFeedback({
      fieldLogCreated: true,
      pendingReview: needsReview,
      rewards: [],
    }),
  };
}

export async function submitOfferWorkAction(formData: FormData): Promise<VolunteerBoardActionResult> {
  return createListingInternal("OFFER", formData);
}

export async function submitRequestAssistanceAction(
  formData: FormData,
): Promise<VolunteerBoardActionResult> {
  const urgency = String(formData.get("urgencyLevel") ?? "NORMAL");
  const urgencyLevel = ["LOW", "NORMAL", "TIME_SENSITIVE", "ONGOING"].includes(urgency)
    ? (urgency as VolunteerUrgencyLevel)
    : "NORMAL";
  return createListingInternal("REQUEST", formData, urgencyLevel);
}

const responseSchema = z.object({
  listingSlug: z.string().min(1),
  message: z.string().min(20).max(5000),
  skills: z.string().max(1000).optional(),
  availability: z.string().max(500).optional(),
  consentRelay: z.literal("on").optional(),
});

export async function submitListingResponseAction(
  formData: FormData,
): Promise<VolunteerBoardActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const parsed = responseSchema.safeParse({
    listingSlug: formData.get("listingSlug"),
    message: stripCommunityText(String(formData.get("message") ?? ""), 5000),
    skills: formData.get("skills") || undefined,
    availability: formData.get("availability") || undefined,
    consentRelay: formData.get("consentRelay") === "on" ? "on" : undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid response." };
  }
  if (!parsed.data.consentRelay) {
    return { success: false, error: "Consent to safe platform relay is required." };
  }

  const safety = volunteerContentSafetyCheck(parsed.data.message);
  if (safety) return { success: false, error: safety };

  const listing = await prisma.volunteerListing.findFirst({
    where: {
      slug: parsed.data.listingSlug,
      status: { in: ["ACTIVE", "MATCHED", "IN_PROGRESS"] },
      reviewStatus: "APPROVED",
    },
  });
  if (!listing) return { success: false, error: "Listing not found or closed." };
  if (listing.creatorUserId === auth.id) {
    return { success: false, error: "You cannot respond to your own listing." };
  }
  if (listing.contactMode === "NO_CONTACT") {
    return { success: false, error: "This listing does not accept responses." };
  }

  const response = await prisma.volunteerListingResponse.upsert({
    where: {
      listingId_userId: { listingId: listing.id, userId: auth.id },
    },
    create: {
      listingId: listing.id,
      userId: auth.id,
      message: parsed.data.message,
      skills: parsed.data.skills?.trim() || null,
      availability: parsed.data.availability?.trim() || null,
      consentRelay: true,
      status: "PENDING",
    },
    update: {
      message: parsed.data.message,
      skills: parsed.data.skills?.trim() || null,
      availability: parsed.data.availability?.trim() || null,
      status: "PENDING",
    },
  });

  const player = await getPlayerLabel(auth.id);
  await createVolunteerFieldLog(
    auth.id,
    `${player} responded to a Volunteer Board listing (private).`,
    "private",
  );

  await writeAuditLog({
    action: "volunteer.listing.response",
    actorId: auth.id,
    targetType: "VolunteerListingResponse",
    targetId: response.id,
    metadata: { listingId: listing.id },
  });

  revalidateVolunteerPaths([`/community/volunteer/listings/${listing.slug}`]);
  return { success: true, slug: listing.slug };
}

export async function reviewVolunteerListingAction(
  listingId: string,
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION",
  reviewNote?: string,
): Promise<VolunteerBoardActionResult> {
  const auth = await getModeratorUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const listing = await prisma.volunteerListing.findUnique({ where: { id: listingId } });
  if (!listing) return { success: false, error: "Listing not found." };

  const reviewStatus = decision === "APPROVED" ? "APPROVED" : decision === "REJECTED" ? "REJECTED" : "NEEDS_REVISION";
  const status =
    decision === "APPROVED"
      ? "ACTIVE"
      : decision === "REJECTED"
        ? "REJECTED"
        : "NEEDS_REVISION";

  await prisma.volunteerListing.update({
    where: { id: listingId },
    data: {
      reviewStatus,
      status,
      reviewedById: auth.id,
      reviewedAt: new Date(),
      reviewNote: reviewNote?.slice(0, 500) ?? null,
    },
  });

  if (decision === "APPROVED") {
    const player = await getPlayerLabel(listing.creatorUserId);
    await createVolunteerFieldLog(
      listing.creatorUserId,
      `${player} had a Volunteer Board listing approved.`,
      listing.visibility === "PUBLIC" ? "approved_users" : "private",
    );
  }

  await writeAuditLog({
    action: "volunteer.listing.review",
    actorId: auth.id,
    targetType: "VolunteerListing",
    targetId: listingId,
    metadata: { decision },
  });

  revalidateVolunteerPaths([`/community/volunteer/listings/${listing.slug}`]);
  return { success: true, slug: listing.slug };
}

export async function reviewVolunteerListingResponseAction(
  responseId: string,
  status: VolunteerListingResponseStatus,
  reviewNote?: string,
): Promise<VolunteerBoardActionResult> {
  const auth = await getModeratorUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const response = await prisma.volunteerListingResponse.findUnique({
    where: { id: responseId },
    include: { listing: true },
  });
  if (!response) return { success: false, error: "Response not found." };

  await prisma.volunteerListingResponse.update({
    where: { id: responseId },
    data: {
      status,
      reviewNote: reviewNote?.slice(0, 500) ?? null,
      reviewedById: auth.id,
      reviewedAt: new Date(),
    },
  });

  if (status === "ACCEPTED" && response.listing.contactMode === "MESSAGE_THREAD_AFTER_ACCEPTANCE") {
    await prisma.volunteerMessageThread.upsert({
      where: {
        listingId_ownerUserId_participantUserId: {
          listingId: response.listingId,
          ownerUserId: response.listing.creatorUserId,
          participantUserId: response.userId,
        },
      },
      create: {
        listingId: response.listingId,
        listingResponseId: response.id,
        ownerUserId: response.listing.creatorUserId,
        participantUserId: response.userId,
        status: "OPEN",
      },
      update: { listingResponseId: response.id, status: "OPEN" },
    });
  }

  if (status === "ACCEPTED") {
    const player = await getPlayerLabel(response.userId);
    await createVolunteerFieldLog(
      response.userId,
      `${player} completed a community support signal.`,
      "approved_users",
    );
  }

  await writeAuditLog({
    action: "volunteer.listing.response.review",
    actorId: auth.id,
    targetType: "VolunteerListingResponse",
    targetId: responseId,
    metadata: { status },
  });

  revalidateVolunteerPaths([
    `/community/volunteer/listings/${response.listing.slug}`,
    "/community/volunteer/messages",
  ]);
  return { success: true, slug: response.listing.slug };
}

export async function updateListingStatusAction(
  listingSlug: string,
  status: "PAUSED" | "CLOSED" | "COMPLETED" | "MATCHED" | "IN_PROGRESS",
): Promise<VolunteerBoardActionResult> {
  const user = await requireAuth();
  const listing = await prisma.volunteerListing.findUnique({ where: { slug: listingSlug } });
  if (!listing || listing.creatorUserId !== user.id) {
    return { success: false, error: "Listing not found or not owned by you." };
  }

  await prisma.volunteerListing.update({
    where: { id: listing.id },
    data: { status },
  });

  revalidateVolunteerPaths([`/community/volunteer/listings/${listingSlug}`, "/community/volunteer/my-signals"]);
  return { success: true, slug: listingSlug };
}

const messageSchema = z.object({
  threadId: z.string().min(1),
  body: z.string().min(1).max(4000),
});

export async function sendVolunteerMessageAction(
  formData: FormData,
): Promise<VolunteerBoardActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const parsed = messageSchema.safeParse({
    threadId: formData.get("threadId"),
    body: stripCommunityText(String(formData.get("body") ?? ""), 4000),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  const safety = volunteerContentSafetyCheck(parsed.data.body);
  if (safety) return { success: false, error: safety };

  const thread = await prisma.volunteerMessageThread.findUnique({
    where: { id: parsed.data.threadId },
  });
  if (!thread || thread.status !== "OPEN") {
    return { success: false, error: "Thread not found or closed." };
  }
  if (thread.ownerUserId !== auth.id && thread.participantUserId !== auth.id) {
    return { success: false, error: "Not a participant in this thread." };
  }

  await prisma.volunteerMessage.create({
    data: {
      threadId: thread.id,
      senderUserId: auth.id,
      body: parsed.data.body,
    },
  });

  await prisma.volunteerMessageThread.update({
    where: { id: thread.id },
    data: { updatedAt: new Date() },
  });

  revalidateVolunteerPaths([`/community/volunteer/messages/${thread.id}`]);
  return { success: true, threadId: thread.id };
}

export async function acceptListingResponseFormAction(formData: FormData): Promise<void> {
  const responseId = String(formData.get("responseId") ?? "");
  if (!responseId) return;
  await acceptListingResponseAction(responseId);
}

export async function closeListingFormAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("listingSlug") ?? "");
  if (!slug) return;
  await updateListingStatusAction(slug, "CLOSED");
}

export async function reportVolunteerListingAction(
  listingSlug: string,
  reason: string,
): Promise<VolunteerBoardActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { success: false, error: auth.error };

  const listing = await prisma.volunteerListing.findUnique({ where: { slug: listingSlug } });
  if (!listing) return { success: false, error: "Listing not found." };

  const report = await prisma.moderationReport.create({
    data: {
      targetType: "VolunteerListing",
      targetId: listing.id,
      reason: stripCommunityText(reason, 500),
      reporterId: auth.id,
      status: "Open",
    },
  });

  await writeAuditLog({
    action: "volunteer.listing.report",
    actorId: auth.id,
    targetType: "ModerationReport",
    targetId: report.id,
    metadata: { listingId: listing.id },
  });

  return { success: true };
}

export async function acceptListingResponseAction(
  responseId: string,
): Promise<VolunteerBoardActionResult> {
  const user = await requireAuth();
  const response = await prisma.volunteerListingResponse.findUnique({
    where: { id: responseId },
    include: { listing: true },
  });
  if (!response || response.listing.creatorUserId !== user.id) {
    return { success: false, error: "Response not found." };
  }

  await prisma.volunteerListingResponse.update({
    where: { id: responseId },
    data: { status: "ACCEPTED", reviewedAt: new Date() },
  });

  let threadId: string | undefined;
  if (response.listing.contactMode === "MESSAGE_THREAD_AFTER_ACCEPTANCE") {
    const thread = await prisma.volunteerMessageThread.upsert({
      where: {
        listingId_ownerUserId_participantUserId: {
          listingId: response.listingId,
          ownerUserId: response.listing.creatorUserId,
          participantUserId: response.userId,
        },
      },
      create: {
        listingId: response.listingId,
        listingResponseId: response.id,
        ownerUserId: response.listing.creatorUserId,
        participantUserId: response.userId,
      },
      update: { listingResponseId: response.id, status: "OPEN" },
    });
    threadId = thread.id;
  }

  await prisma.volunteerListing.update({
    where: { id: response.listingId },
    data: { status: "MATCHED" },
  });

  revalidateVolunteerPaths([
    `/community/volunteer/listings/${response.listing.slug}`,
    "/community/volunteer/messages",
  ]);
  return { success: true, threadId, slug: response.listing.slug };
}
