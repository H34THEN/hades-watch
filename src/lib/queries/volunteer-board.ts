import type {
  VolunteerListingStatus,
  VolunteerListingType,
  VolunteerListingCategory,
  VolunteerOpportunityStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { volunteerDisplayName } from "@/lib/volunteer/display";

export { volunteerDisplayName };

const authorSelect = {
  id: true,
  name: true,
  email: true,
  character: { select: { callsign: true } },
  forumProfile: { select: { displayName: true } },
} as const;

export async function getVolunteerBoardListings(options?: {
  types?: VolunteerListingType[];
  category?: VolunteerListingCategory;
  search?: string;
  userId?: string;
}) {
  const statuses: VolunteerListingStatus[] = ["ACTIVE", "MATCHED", "IN_PROGRESS"];
  return prisma.volunteerListing.findMany({
    where: {
      status: { in: statuses },
      reviewStatus: "APPROVED",
      visibility: { in: ["APPROVED_USERS", "PUBLIC"] },
      ...(options?.types?.length ? { listingType: { in: options.types } } : {}),
      ...(options?.category ? { category: options.category } : {}),
      ...(options?.search
        ? {
            OR: [
              { title: { contains: options.search, mode: "insensitive" } },
              { description: { contains: options.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      creator: { select: authorSelect },
      _count: { select: { responses: true } },
    },
  });
}

export async function getVolunteerListingBySlug(slug: string) {
  return prisma.volunteerListing.findUnique({
    where: { slug },
    include: {
      creator: { select: authorSelect },
      responses: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: authorSelect } },
      },
      _count: { select: { responses: true, threads: true } },
    },
  });
}

export async function getUserVolunteerListings(userId: string) {
  return prisma.volunteerListing.findMany({
    where: { creatorUserId: userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { responses: true } } },
  });
}

export async function getUserVolunteerListingResponses(userId: string) {
  return prisma.volunteerListingResponse.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      listing: { select: { title: true, slug: true, listingType: true, status: true } },
    },
  });
}

export async function getVolunteerOpportunitiesForBoard(
  status?: VolunteerOpportunityStatus | VolunteerOpportunityStatus[],
) {
  const statusFilter = status ?? ["OPEN", "CLAIMED", "IN_PROGRESS"];
  return prisma.volunteerOpportunity.findMany({
    where: { status: Array.isArray(statusFilter) ? { in: statusFilter } : statusFilter },
    orderBy: [{ isStarterSeed: "desc" }, { createdAt: "desc" }],
    include: { _count: { select: { responses: true } } },
  });
}

export async function getVolunteerMessageThreadsForUser(userId: string) {
  return prisma.volunteerMessageThread.findMany({
    where: {
      OR: [{ ownerUserId: userId }, { participantUserId: userId }],
      status: { not: "BLOCKED" },
    },
    orderBy: { updatedAt: "desc" },
    include: {
      listing: { select: { title: true, slug: true } },
      owner: { select: authorSelect },
      participant: { select: authorSelect },
      messages: {
        where: { moderationStatus: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

export async function getVolunteerMessageThreadForUser(threadId: string, userId: string) {
  const thread = await prisma.volunteerMessageThread.findUnique({
    where: { id: threadId },
    include: {
      listing: { select: { title: true, slug: true, creatorUserId: true } },
      owner: { select: authorSelect },
      participant: { select: authorSelect },
      messages: {
        where: { moderationStatus: "ACTIVE" },
        orderBy: { createdAt: "asc" },
        include: { sender: { select: authorSelect } },
      },
    },
  });
  if (!thread) return null;
  if (thread.ownerUserId !== userId && thread.participantUserId !== userId) return null;
  return thread;
}

export async function getPendingVolunteerListings(limit = 30) {
  return prisma.volunteerListing.findMany({
    where: { reviewStatus: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: limit,
    include: { creator: { select: authorSelect } },
  });
}
