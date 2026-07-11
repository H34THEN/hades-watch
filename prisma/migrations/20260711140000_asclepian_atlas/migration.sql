-- Asclepian Atlas full-body check-in tool

CREATE TABLE "AsclepianAtlasEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "checkInType" TEXT NOT NULL DEFAULT 'full_body_check_in',
    "bodyMapVersion" TEXT NOT NULL DEFAULT 'atlas-v1',
    "markersJson" JSONB NOT NULL,
    "contextTagsJson" JSONB,
    "globalRatingsJson" JSONB,
    "overallNotes" TEXT,
    "markedForReview" BOOLEAN NOT NULL DEFAULT false,
    "circeLinkedEntryId" TEXT,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AsclepianAtlasEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AsclepianAtlasSettings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "settingsJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AsclepianAtlasSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AsclepianAtlasExport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "entryId" TEXT,
    "exportType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AsclepianAtlasExport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AsclepianAtlasEntry_userId_idx" ON "AsclepianAtlasEntry"("userId");
CREATE INDEX "AsclepianAtlasEntry_checkInType_idx" ON "AsclepianAtlasEntry"("checkInType");
CREATE INDEX "AsclepianAtlasEntry_createdAt_idx" ON "AsclepianAtlasEntry"("createdAt");
CREATE INDEX "AsclepianAtlasEntry_markedForReview_idx" ON "AsclepianAtlasEntry"("markedForReview");

CREATE UNIQUE INDEX "AsclepianAtlasSettings_userId_key" ON "AsclepianAtlasSettings"("userId");
CREATE INDEX "AsclepianAtlasSettings_userId_idx" ON "AsclepianAtlasSettings"("userId");

CREATE INDEX "AsclepianAtlasExport_userId_idx" ON "AsclepianAtlasExport"("userId");
CREATE INDEX "AsclepianAtlasExport_entryId_idx" ON "AsclepianAtlasExport"("entryId");

ALTER TABLE "AsclepianAtlasEntry" ADD CONSTRAINT "AsclepianAtlasEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AsclepianAtlasSettings" ADD CONSTRAINT "AsclepianAtlasSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AsclepianAtlasExport" ADD CONSTRAINT "AsclepianAtlasExport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
