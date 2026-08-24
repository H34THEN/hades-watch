-- Xenobiology discovery foundation: private field records, registry identities, claim scaffold

CREATE TYPE "XenobiologyEntityType" AS ENUM ('FAUNA', 'FLORA', 'BIOME', 'PLANET', 'ECOSYSTEM', 'CLADE');
CREATE TYPE "XenobiologyVisibility" AS ENUM ('PRIVATE', 'UNLISTED', 'PUBLIC');
CREATE TYPE "XenobiologyDiscoverySource" AS ENUM ('WORKSHOP', 'FIELD_ENCOUNTER');
CREATE TYPE "XenobiologyRecordState" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

CREATE TABLE "XenobiologyRegistryEntry" (
    "id" TEXT NOT NULL,
    "identitySchemaVersion" TEXT NOT NULL,
    "entityType" "XenobiologyEntityType" NOT NULL,
    "fullFingerprint" TEXT NOT NULL,
    "displayFingerprint" TEXT NOT NULL,
    "canonicalIdentity" TEXT NOT NULL,
    "identityPayload" JSONB NOT NULL,
    "generationRecipeHash" TEXT,
    "discoverySource" "XenobiologyDiscoverySource" NOT NULL DEFAULT 'WORKSHOP',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologyRegistryEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "XenobiologyRecord" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "entityType" "XenobiologyEntityType" NOT NULL,
    "title" TEXT NOT NULL,
    "fieldNotes" TEXT NOT NULL DEFAULT '',
    "visibility" "XenobiologyVisibility" NOT NULL DEFAULT 'PRIVATE',
    "discoverySource" "XenobiologyDiscoverySource" NOT NULL DEFAULT 'WORKSHOP',
    "recordState" "XenobiologyRecordState" NOT NULL DEFAULT 'ACTIVE',
    "identitySchemaVersion" TEXT,
    "identityPayload" JSONB,
    "canonicalIdentity" TEXT,
    "fullFingerprint" TEXT,
    "displayFingerprint" TEXT,
    "generationRecipeHash" TEXT,
    "registryEntryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "XenobiologyRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "XenobiologyDiscoveryClaim" (
    "id" TEXT NOT NULL,
    "registryEntryId" TEXT NOT NULL,
    "discovererId" TEXT NOT NULL,
    "discoverySource" "XenobiologyDiscoverySource" NOT NULL,
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologyDiscoveryClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "XenobiologyRegistryEntry_identitySchemaVersion_fullFingerprint_key" ON "XenobiologyRegistryEntry"("identitySchemaVersion", "fullFingerprint");
CREATE INDEX "XenobiologyRegistryEntry_entityType_idx" ON "XenobiologyRegistryEntry"("entityType");
CREATE INDEX "XenobiologyRegistryEntry_fullFingerprint_idx" ON "XenobiologyRegistryEntry"("fullFingerprint");

CREATE INDEX "XenobiologyRecord_ownerId_idx" ON "XenobiologyRecord"("ownerId");
CREATE INDEX "XenobiologyRecord_ownerId_deletedAt_idx" ON "XenobiologyRecord"("ownerId", "deletedAt");
CREATE INDEX "XenobiologyRecord_entityType_idx" ON "XenobiologyRecord"("entityType");
CREATE INDEX "XenobiologyRecord_fullFingerprint_idx" ON "XenobiologyRecord"("fullFingerprint");
CREATE INDEX "XenobiologyRecord_visibility_idx" ON "XenobiologyRecord"("visibility");
CREATE INDEX "XenobiologyRecord_recordState_idx" ON "XenobiologyRecord"("recordState");

CREATE UNIQUE INDEX "XenobiologyDiscoveryClaim_registryEntryId_key" ON "XenobiologyDiscoveryClaim"("registryEntryId");
CREATE INDEX "XenobiologyDiscoveryClaim_discovererId_idx" ON "XenobiologyDiscoveryClaim"("discovererId");

ALTER TABLE "XenobiologyRecord" ADD CONSTRAINT "XenobiologyRecord_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyRecord" ADD CONSTRAINT "XenobiologyRecord_registryEntryId_fkey" FOREIGN KEY ("registryEntryId") REFERENCES "XenobiologyRegistryEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "XenobiologyDiscoveryClaim" ADD CONSTRAINT "XenobiologyDiscoveryClaim_registryEntryId_fkey" FOREIGN KEY ("registryEntryId") REFERENCES "XenobiologyRegistryEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyDiscoveryClaim" ADD CONSTRAINT "XenobiologyDiscoveryClaim_discovererId_fkey" FOREIGN KEY ("discovererId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
