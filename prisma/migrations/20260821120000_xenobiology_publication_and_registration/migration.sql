-- Xenobiology Phase 3: publication and registration idempotency

CREATE TYPE "XenobiologyPublicationState" AS ENUM ('DRAFT', 'PUBLISHED', 'WITHDRAWN');

ALTER TABLE "XenobiologyRecord" ADD COLUMN "identityLocked" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "XenobiologyRecord" ADD COLUMN "identitySealedAt" TIMESTAMP(3);

CREATE TABLE "XenobiologyPublication" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "registryEntryId" TEXT NOT NULL,
    "publisherId" TEXT NOT NULL,
    "entityType" "XenobiologyEntityType" NOT NULL,
    "publicTitle" TEXT NOT NULL,
    "publicSummary" TEXT,
    "publicFieldNote" TEXT,
    "state" "XenobiologyPublicationState" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "withdrawnAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologyPublication_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "XenobiologyIdempotencyKey" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "resultJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologyIdempotencyKey_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "XenobiologyPublication_registryEntryId_state_idx" ON "XenobiologyPublication"("registryEntryId", "state");
CREATE INDEX "XenobiologyPublication_publisherId_idx" ON "XenobiologyPublication"("publisherId");
CREATE INDEX "XenobiologyPublication_entityType_state_publishedAt_idx" ON "XenobiologyPublication"("entityType", "state", "publishedAt");
CREATE INDEX "XenobiologyPublication_state_publishedAt_idx" ON "XenobiologyPublication"("state", "publishedAt");

CREATE UNIQUE INDEX "XenobiologyIdempotencyKey_userId_operation_key_key" ON "XenobiologyIdempotencyKey"("userId", "operation", "key");
CREATE INDEX "XenobiologyIdempotencyKey_expiresAt_idx" ON "XenobiologyIdempotencyKey"("expiresAt");

ALTER TABLE "XenobiologyPublication" ADD CONSTRAINT "XenobiologyPublication_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "XenobiologyRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyPublication" ADD CONSTRAINT "XenobiologyPublication_registryEntryId_fkey" FOREIGN KEY ("registryEntryId") REFERENCES "XenobiologyRegistryEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyPublication" ADD CONSTRAINT "XenobiologyPublication_publisherId_fkey" FOREIGN KEY ("publisherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyIdempotencyKey" ADD CONSTRAINT "XenobiologyIdempotencyKey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
