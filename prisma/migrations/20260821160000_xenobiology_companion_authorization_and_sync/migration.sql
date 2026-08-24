-- CreateEnum
CREATE TYPE "XenobiologySyncOperation" AS ENUM ('CREATED', 'UPDATED', 'ARCHIVED', 'RESTORED', 'DELETED');

-- AlterTable
ALTER TABLE "XenobiologyRecord" ADD COLUMN "syncRevision" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "XenobiologyCompanionAuthorizationCode" (
    "id" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "redirectUri" TEXT NOT NULL,
    "codeChallenge" TEXT NOT NULL,
    "codeChallengeMethod" TEXT NOT NULL DEFAULT 'S256',
    "scopes" TEXT[],
    "deviceInstanceId" TEXT NOT NULL,
    "deviceName" TEXT NOT NULL,
    "platform" TEXT,
    "state" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),

    CONSTRAINT "XenobiologyCompanionAuthorizationCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologyCompanionSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "deviceInstanceId" TEXT NOT NULL,
    "deviceName" TEXT NOT NULL,
    "platform" TEXT,
    "scopes" TEXT[],
    "refreshFamilyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "revocationReason" TEXT,

    CONSTRAINT "XenobiologyCompanionSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologyCompanionAccessToken" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "scopes" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "XenobiologyCompanionAccessToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologyCompanionRefreshToken" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "parentTokenId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "XenobiologyCompanionRefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologyCompanionRecordAlias" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "clientRecordId" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XenobiologyCompanionRecordAlias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologySyncChange" (
    "id" TEXT NOT NULL,
    "sequence" BIGSERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "operation" "XenobiologySyncOperation" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XenobiologySyncChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XenobiologySyncMutationReceipt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "clientMutationId" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "resultJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologySyncMutationReceipt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologyCompanionAuthorizationCode_codeHash_key" ON "XenobiologyCompanionAuthorizationCode"("codeHash");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionAuthorizationCode_expiresAt_idx" ON "XenobiologyCompanionAuthorizationCode"("expiresAt");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionAuthorizationCode_userId_idx" ON "XenobiologyCompanionAuthorizationCode"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologyCompanionSession_userId_clientId_deviceInstanceId_key" ON "XenobiologyCompanionSession"("userId", "clientId", "deviceInstanceId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionSession_userId_idx" ON "XenobiologyCompanionSession"("userId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionSession_revokedAt_idx" ON "XenobiologyCompanionSession"("revokedAt");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologyCompanionAccessToken_tokenHash_key" ON "XenobiologyCompanionAccessToken"("tokenHash");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionAccessToken_sessionId_idx" ON "XenobiologyCompanionAccessToken"("sessionId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionAccessToken_expiresAt_idx" ON "XenobiologyCompanionAccessToken"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologyCompanionRefreshToken_tokenHash_key" ON "XenobiologyCompanionRefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionRefreshToken_sessionId_idx" ON "XenobiologyCompanionRefreshToken"("sessionId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionRefreshToken_familyId_idx" ON "XenobiologyCompanionRefreshToken"("familyId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionRefreshToken_expiresAt_idx" ON "XenobiologyCompanionRefreshToken"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologyCompanionRecordAlias_userId_clientRecordId_key" ON "XenobiologyCompanionRecordAlias"("userId", "clientRecordId");

-- CreateIndex
CREATE INDEX "XenobiologyCompanionRecordAlias_recordId_idx" ON "XenobiologyCompanionRecordAlias"("recordId");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologySyncChange_sequence_key" ON "XenobiologySyncChange"("sequence");

-- CreateIndex
CREATE INDEX "XenobiologySyncChange_userId_sequence_idx" ON "XenobiologySyncChange"("userId", "sequence");

-- CreateIndex
CREATE INDEX "XenobiologySyncChange_userId_recordId_idx" ON "XenobiologySyncChange"("userId", "recordId");

-- CreateIndex
CREATE UNIQUE INDEX "XenobiologySyncMutationReceipt_sessionId_clientMutationId_key" ON "XenobiologySyncMutationReceipt"("sessionId", "clientMutationId");

-- CreateIndex
CREATE INDEX "XenobiologySyncMutationReceipt_expiresAt_idx" ON "XenobiologySyncMutationReceipt"("expiresAt");

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionAuthorizationCode" ADD CONSTRAINT "XenobiologyCompanionAuthorizationCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionSession" ADD CONSTRAINT "XenobiologyCompanionSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionAccessToken" ADD CONSTRAINT "XenobiologyCompanionAccessToken_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "XenobiologyCompanionSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionRefreshToken" ADD CONSTRAINT "XenobiologyCompanionRefreshToken_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "XenobiologyCompanionSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionRecordAlias" ADD CONSTRAINT "XenobiologyCompanionRecordAlias_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologyCompanionRecordAlias" ADD CONSTRAINT "XenobiologyCompanionRecordAlias_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "XenobiologyRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologySyncChange" ADD CONSTRAINT "XenobiologySyncChange_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XenobiologySyncMutationReceipt" ADD CONSTRAINT "XenobiologySyncMutationReceipt_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "XenobiologyCompanionSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill sync change log for existing records (full resync baseline)
INSERT INTO "XenobiologySyncChange" ("id", "userId", "recordId", "revision", "operation", "createdAt")
SELECT
    gen_random_uuid()::text,
    r."ownerId",
    r."id",
    COALESCE(r."syncRevision", 1),
    CASE
        WHEN r."deletedAt" IS NOT NULL THEN 'DELETED'::"XenobiologySyncOperation"
        WHEN r."recordState" = 'ARCHIVED' THEN 'ARCHIVED'::"XenobiologySyncOperation"
        ELSE 'CREATED'::"XenobiologySyncOperation"
    END,
    r."createdAt"
FROM "XenobiologyRecord" r;
