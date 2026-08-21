-- Xenobiology Phase 4: canonical naming and dossier foundation

CREATE TYPE "XenobiologyNamingProposalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN', 'SUPERSEDED');
CREATE TYPE "XenobiologyNamingRejectionReason" AS ENUM (
  'inappropriate_content',
  'misleading_or_impersonating',
  'reserved_terminology',
  'confusing_duplicate',
  'formatting_or_quality',
  'rights_concern',
  'lore_conflict',
  'other'
);

ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalCommonName" TEXT;
ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalCommonNameNormalized" TEXT;
ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalScientificName" TEXT;
ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalScientificNameNormalized" TEXT;
ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalPronunciation" TEXT;
ALTER TABLE "XenobiologyRegistryEntry" ADD COLUMN "canonicalNameUpdatedAt" TIMESTAMP(3);

CREATE INDEX "XenobiologyRegistryEntry_canonicalCommonNameNormalized_idx" ON "XenobiologyRegistryEntry"("canonicalCommonNameNormalized");
CREATE INDEX "XenobiologyRegistryEntry_canonicalScientificNameNormalized_idx" ON "XenobiologyRegistryEntry"("canonicalScientificNameNormalized");

CREATE TABLE "XenobiologyNamingProposal" (
    "id" TEXT NOT NULL,
    "registryEntryId" TEXT NOT NULL,
    "proposerId" TEXT NOT NULL,
    "commonName" TEXT NOT NULL,
    "commonNameNormalized" TEXT NOT NULL,
    "scientificName" TEXT,
    "scientificNameNormalized" TEXT,
    "pronunciation" TEXT,
    "proposalNote" TEXT,
    "status" "XenobiologyNamingProposalStatus" NOT NULL DEFAULT 'PENDING',
    "activeSlotKey" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "rejectionReason" "XenobiologyNamingRejectionReason",
    "rejectionFeedback" TEXT,
    "internalModeratorNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XenobiologyNamingProposal_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "XenobiologyNameHistory" (
    "id" TEXT NOT NULL,
    "registryEntryId" TEXT NOT NULL,
    "proposalId" TEXT,
    "commonName" TEXT NOT NULL,
    "scientificName" TEXT,
    "pronunciation" TEXT,
    "effectiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "supersededAt" TIMESTAMP(3),
    "reasonCategory" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XenobiologyNameHistory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "XenobiologyNamingProposal_activeSlotKey_key" ON "XenobiologyNamingProposal"("activeSlotKey");
CREATE INDEX "XenobiologyNamingProposal_registryEntryId_status_idx" ON "XenobiologyNamingProposal"("registryEntryId", "status");
CREATE INDEX "XenobiologyNamingProposal_proposerId_idx" ON "XenobiologyNamingProposal"("proposerId");
CREATE INDEX "XenobiologyNamingProposal_status_submittedAt_idx" ON "XenobiologyNamingProposal"("status", "submittedAt");
CREATE INDEX "XenobiologyNameHistory_registryEntryId_effectiveAt_idx" ON "XenobiologyNameHistory"("registryEntryId", "effectiveAt");

ALTER TABLE "XenobiologyNamingProposal" ADD CONSTRAINT "XenobiologyNamingProposal_registryEntryId_fkey" FOREIGN KEY ("registryEntryId") REFERENCES "XenobiologyRegistryEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyNamingProposal" ADD CONSTRAINT "XenobiologyNamingProposal_proposerId_fkey" FOREIGN KEY ("proposerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyNamingProposal" ADD CONSTRAINT "XenobiologyNamingProposal_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "XenobiologyNameHistory" ADD CONSTRAINT "XenobiologyNameHistory_registryEntryId_fkey" FOREIGN KEY ("registryEntryId") REFERENCES "XenobiologyRegistryEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XenobiologyNameHistory" ADD CONSTRAINT "XenobiologyNameHistory_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "XenobiologyNamingProposal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
