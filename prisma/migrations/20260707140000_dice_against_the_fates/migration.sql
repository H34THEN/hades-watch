-- Dice Against the Fates: wallet, sessions, daily limits

-- AlterEnum AdminGrantType
ALTER TYPE "AdminGrantType" ADD VALUE IF NOT EXISTS 'edicts';

-- AlterEnum RewardSourceType
ALTER TYPE "RewardSourceType" ADD VALUE IF NOT EXISTS 'dice_game';

CREATE TABLE "UserWallet" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "silverEdicts" INTEGER NOT NULL DEFAULT 10000,
    "fateThreads" INTEGER NOT NULL DEFAULT 0,
    "gateTokens" INTEGER NOT NULL DEFAULT 0,
    "riverObols" INTEGER NOT NULL DEFAULT 0,
    "omenMarks" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserWallet_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DiceGameSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "opponent" TEXT NOT NULL,
    "stakeSilver" INTEGER NOT NULL DEFAULT 0,
    "playerRollsJson" JSONB NOT NULL,
    "opponentRollsJson" JSONB,
    "result" TEXT NOT NULL,
    "resultLabel" TEXT NOT NULL,
    "resultSummary" TEXT,
    "edictDeltaSilver" INTEGER NOT NULL DEFAULT 0,
    "rewardsJson" JSONB,
    "badgeProgressJson" JSONB,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiceGameSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DiceDailyLimit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "localDate" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "rewardedPlays" INTEGER NOT NULL DEFAULT 0,
    "edictsWonSilver" INTEGER NOT NULL DEFAULT 0,
    "edictsLostSilver" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiceDailyLimit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserWallet_userId_key" ON "UserWallet"("userId");
CREATE INDEX "UserWallet_userId_idx" ON "UserWallet"("userId");

CREATE UNIQUE INDEX "DiceGameSession_userId_idempotencyKey_key" ON "DiceGameSession"("userId", "idempotencyKey");
CREATE INDEX "DiceGameSession_userId_idx" ON "DiceGameSession"("userId");
CREATE INDEX "DiceGameSession_mode_idx" ON "DiceGameSession"("mode");
CREATE INDEX "DiceGameSession_createdAt_idx" ON "DiceGameSession"("createdAt");

CREATE UNIQUE INDEX "DiceDailyLimit_userId_localDate_mode_key" ON "DiceDailyLimit"("userId", "localDate", "mode");
CREATE INDEX "DiceDailyLimit_userId_idx" ON "DiceDailyLimit"("userId");
CREATE INDEX "DiceDailyLimit_localDate_idx" ON "DiceDailyLimit"("localDate");

ALTER TABLE "UserWallet" ADD CONSTRAINT "UserWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DiceGameSession" ADD CONSTRAINT "DiceGameSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DiceDailyLimit" ADD CONSTRAINT "DiceDailyLimit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
