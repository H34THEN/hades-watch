-- Volunteer Help Exchange: listings, listing responses, message threads

CREATE TYPE "VolunteerListingType" AS ENUM ('OFFER', 'REQUEST', 'OPPORTUNITY');
CREATE TYPE "VolunteerListingCategory" AS ENUM (
  'DOCUMENTATION', 'ACCESSIBILITY', 'DESIGN', 'ART_ASSETS', 'DEVELOPMENT',
  'MODERATION_SUPPORT', 'LORE_WORLDBUILDING', 'COMMUNITY_WELCOME', 'TESTING_QA',
  'TRANSLATION', 'SELF_HOSTING_HELP', 'MUTUAL_AID_EDUCATION', 'EVENT_SUPPORT', 'PROFILE_THEME_HELP'
);
CREATE TYPE "VolunteerLocationMode" AS ENUM ('ONLINE', 'REMOTE', 'LOCAL_UNSPECIFIED', 'HYBRID_UNSPECIFIED');
CREATE TYPE "VolunteerListingVisibility" AS ENUM ('PRIVATE', 'APPROVED_USERS', 'PUBLIC', 'GUILD_ONLY');
CREATE TYPE "VolunteerContactMode" AS ENUM ('NO_CONTACT', 'PLATFORM_REPLIES', 'MESSAGE_THREAD_AFTER_ACCEPTANCE');
CREATE TYPE "VolunteerListingStatus" AS ENUM (
  'DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'MATCHED', 'IN_PROGRESS', 'COMPLETED',
  'PAUSED', 'CLOSED', 'REJECTED', 'NEEDS_REVISION'
);
CREATE TYPE "VolunteerReviewStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'NEEDS_REVISION');
CREATE TYPE "VolunteerUrgencyLevel" AS ENUM ('LOW', 'NORMAL', 'TIME_SENSITIVE', 'ONGOING');
CREATE TYPE "VolunteerListingResponseStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'NEEDS_REVISION', 'CLOSED');
CREATE TYPE "VolunteerMessageThreadStatus" AS ENUM ('OPEN', 'CLOSED', 'BLOCKED');
CREATE TYPE "VolunteerMessageModerationStatus" AS ENUM ('ACTIVE', 'HIDDEN', 'FLAGGED');

ALTER TYPE "VolunteerResponseStatus" ADD VALUE IF NOT EXISTS 'NEEDS_REVISION';
ALTER TYPE "VolunteerResponseStatus" ADD VALUE IF NOT EXISTS 'CLOSED';

CREATE TABLE "VolunteerListing" (
  "id" TEXT NOT NULL,
  "creatorUserId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "listingType" "VolunteerListingType" NOT NULL,
  "category" "VolunteerListingCategory" NOT NULL,
  "description" TEXT NOT NULL,
  "skills" TEXT,
  "availability" TEXT,
  "timeEstimate" TEXT,
  "locationMode" "VolunteerLocationMode" NOT NULL DEFAULT 'ONLINE',
  "boundaries" TEXT,
  "visibility" "VolunteerListingVisibility" NOT NULL DEFAULT 'PRIVATE',
  "contactMode" "VolunteerContactMode" NOT NULL DEFAULT 'PLATFORM_REPLIES',
  "urgencyLevel" "VolunteerUrgencyLevel",
  "status" "VolunteerListingStatus" NOT NULL DEFAULT 'DRAFT',
  "reviewStatus" "VolunteerReviewStatus" NOT NULL DEFAULT 'DRAFT',
  "safeExternalUrl" TEXT,
  "consentRelay" BOOLEAN NOT NULL DEFAULT false,
  "metadata" JSONB,
  "reviewedById" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "reviewNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VolunteerListing_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VolunteerListingResponse" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "skills" TEXT,
  "availability" TEXT,
  "consentRelay" BOOLEAN NOT NULL DEFAULT true,
  "status" "VolunteerListingResponseStatus" NOT NULL DEFAULT 'PENDING',
  "reviewNote" TEXT,
  "reviewedById" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VolunteerListingResponse_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VolunteerMessageThread" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "listingResponseId" TEXT,
  "ownerUserId" TEXT NOT NULL,
  "participantUserId" TEXT NOT NULL,
  "status" "VolunteerMessageThreadStatus" NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VolunteerMessageThread_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VolunteerMessage" (
  "id" TEXT NOT NULL,
  "threadId" TEXT NOT NULL,
  "senderUserId" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "moderationStatus" "VolunteerMessageModerationStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "editedAt" TIMESTAMP(3),
  "hiddenAt" TIMESTAMP(3),
  CONSTRAINT "VolunteerMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VolunteerListing_slug_key" ON "VolunteerListing"("slug");
CREATE INDEX "VolunteerListing_creatorUserId_idx" ON "VolunteerListing"("creatorUserId");
CREATE INDEX "VolunteerListing_listingType_idx" ON "VolunteerListing"("listingType");
CREATE INDEX "VolunteerListing_category_idx" ON "VolunteerListing"("category");
CREATE INDEX "VolunteerListing_status_idx" ON "VolunteerListing"("status");
CREATE INDEX "VolunteerListing_reviewStatus_idx" ON "VolunteerListing"("reviewStatus");
CREATE INDEX "VolunteerListing_visibility_idx" ON "VolunteerListing"("visibility");

CREATE UNIQUE INDEX "VolunteerListingResponse_listingId_userId_key" ON "VolunteerListingResponse"("listingId", "userId");
CREATE INDEX "VolunteerListingResponse_userId_idx" ON "VolunteerListingResponse"("userId");
CREATE INDEX "VolunteerListingResponse_status_idx" ON "VolunteerListingResponse"("status");

CREATE UNIQUE INDEX "VolunteerMessageThread_listingResponseId_key" ON "VolunteerMessageThread"("listingResponseId");
CREATE UNIQUE INDEX "VolunteerMessageThread_listingId_ownerUserId_participantUserId_key" ON "VolunteerMessageThread"("listingId", "ownerUserId", "participantUserId");
CREATE INDEX "VolunteerMessageThread_ownerUserId_idx" ON "VolunteerMessageThread"("ownerUserId");
CREATE INDEX "VolunteerMessageThread_participantUserId_idx" ON "VolunteerMessageThread"("participantUserId");

CREATE INDEX "VolunteerMessage_threadId_createdAt_idx" ON "VolunteerMessage"("threadId", "createdAt");
CREATE INDEX "VolunteerMessage_senderUserId_idx" ON "VolunteerMessage"("senderUserId");

ALTER TABLE "VolunteerListing" ADD CONSTRAINT "VolunteerListing_creatorUserId_fkey" FOREIGN KEY ("creatorUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerListing" ADD CONSTRAINT "VolunteerListing_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "VolunteerListingResponse" ADD CONSTRAINT "VolunteerListingResponse_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "VolunteerListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerListingResponse" ADD CONSTRAINT "VolunteerListingResponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerListingResponse" ADD CONSTRAINT "VolunteerListingResponse_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "VolunteerMessageThread" ADD CONSTRAINT "VolunteerMessageThread_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "VolunteerListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerMessageThread" ADD CONSTRAINT "VolunteerMessageThread_listingResponseId_fkey" FOREIGN KEY ("listingResponseId") REFERENCES "VolunteerListingResponse"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VolunteerMessageThread" ADD CONSTRAINT "VolunteerMessageThread_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerMessageThread" ADD CONSTRAINT "VolunteerMessageThread_participantUserId_fkey" FOREIGN KEY ("participantUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VolunteerMessage" ADD CONSTRAINT "VolunteerMessage_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "VolunteerMessageThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerMessage" ADD CONSTRAINT "VolunteerMessage_senderUserId_fkey" FOREIGN KEY ("senderUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
