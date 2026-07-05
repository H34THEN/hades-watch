-- CreateEnum
CREATE TYPE "OnboardingProgressStatus" AS ENUM ('AVAILABLE', 'COMPLETE', 'SKIPPED', 'PENDING', 'NEEDS_ATTENTION');

-- CreateTable
CREATE TABLE "OnboardingProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stepSlug" TEXT NOT NULL,
    "status" "OnboardingProgressStatus" NOT NULL DEFAULT 'AVAILABLE',
    "completedAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnboardingProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OnboardingProgress_userId_idx" ON "OnboardingProgress"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "OnboardingProgress_userId_stepSlug_key" ON "OnboardingProgress"("userId", "stepSlug");

-- AddForeignKey
ALTER TABLE "OnboardingProgress" ADD CONSTRAINT "OnboardingProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterEnum
ALTER TYPE "RewardSourceType" ADD VALUE IF NOT EXISTS 'onboarding';
