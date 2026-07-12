-- K0R34D3R focused reading shelf

CREATE TABLE "K0R34D3RReadingItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "originalFileName" TEXT,
    "mimeType" TEXT,
    "fileSizeBytes" INTEGER,
    "storageKey" TEXT,
    "extractedText" TEXT,
    "textPreview" TEXT,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "characterCount" INTEGER NOT NULL DEFAULT 0,
    "currentChunkIndex" INTEGER NOT NULL DEFAULT 0,
    "settingsJson" JSONB,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "K0R34D3RReadingItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "K0R34D3RReadingItem_userId_idx" ON "K0R34D3RReadingItem"("userId");
CREATE INDEX "K0R34D3RReadingItem_sourceType_idx" ON "K0R34D3RReadingItem"("sourceType");
CREATE INDEX "K0R34D3RReadingItem_createdAt_idx" ON "K0R34D3RReadingItem"("createdAt");

ALTER TABLE "K0R34D3RReadingItem" ADD CONSTRAINT "K0R34D3RReadingItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
