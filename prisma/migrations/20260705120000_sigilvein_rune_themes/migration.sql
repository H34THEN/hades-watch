-- SIGILVEIN Phase 4: unlockable rune themes + reading theme archival

ALTER TYPE "RewardMappingRewardType" ADD VALUE IF NOT EXISTS 'rune_theme';
ALTER TYPE "AdminGrantType" ADD VALUE IF NOT EXISTS 'rune_theme';

ALTER TABLE "SigilveinReading" ADD COLUMN IF NOT EXISTS "themeSlug" TEXT;

CREATE TABLE IF NOT EXISTS "UserUnlock" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "unlockType" TEXT NOT NULL,
    "unlockKey" TEXT NOT NULL,
    "sourceType" TEXT,
    "sourceId" TEXT,
    "grantedById" TEXT,
    "reason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "UserUnlock_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "UnlockableReward" (
    "id" TEXT NOT NULL,
    "unlockType" TEXT NOT NULL,
    "unlockKey" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "metadata" JSONB,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UnlockableReward_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "UserUnlock_userId_unlockType_unlockKey_key" ON "UserUnlock"("userId", "unlockType", "unlockKey");
CREATE INDEX IF NOT EXISTS "UserUnlock_userId_idx" ON "UserUnlock"("userId");
CREATE INDEX IF NOT EXISTS "UserUnlock_unlockType_unlockKey_idx" ON "UserUnlock"("unlockType", "unlockKey");
CREATE INDEX IF NOT EXISTS "UserUnlock_grantedById_idx" ON "UserUnlock"("grantedById");

CREATE UNIQUE INDEX IF NOT EXISTS "UnlockableReward_unlockKey_key" ON "UnlockableReward"("unlockKey");
CREATE INDEX IF NOT EXISTS "UnlockableReward_unlockType_idx" ON "UnlockableReward"("unlockType");
CREATE INDEX IF NOT EXISTS "UnlockableReward_category_idx" ON "UnlockableReward"("category");

DO $$ BEGIN
  ALTER TABLE "UserUnlock" ADD CONSTRAINT "UserUnlock_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "UserUnlock" ADD CONSTRAINT "UserUnlock_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
