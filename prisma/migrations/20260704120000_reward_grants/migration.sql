-- CreateEnum
CREATE TYPE "RewardGrantStatus" AS ENUM ('PENDING_REVIEW', 'GRANTED', 'REVOKED', 'DEFERRED', 'DUPLICATE_SKIPPED');

-- CreateTable
CREATE TABLE "RewardGrant" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "characterId" TEXT,
    "rewardSlug" TEXT NOT NULL,
    "rewardType" "RewardMappingRewardType" NOT NULL,
    "sourceType" "RewardSourceType" NOT NULL,
    "sourceId" TEXT,
    "sourceSlug" TEXT NOT NULL,
    "status" "RewardGrantStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "grantedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "reviewNote" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardGrant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RewardGrant_userId_sourceType_sourceSlug_rewardType_rewardS_key" ON "RewardGrant"("userId", "sourceType", "sourceSlug", "rewardType", "rewardSlug");

-- CreateIndex
CREATE INDEX "RewardGrant_userId_createdAt_idx" ON "RewardGrant"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "RewardGrant_status_createdAt_idx" ON "RewardGrant"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "RewardGrant" ADD CONSTRAINT "RewardGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
