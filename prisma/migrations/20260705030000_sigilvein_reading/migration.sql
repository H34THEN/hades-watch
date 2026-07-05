-- CreateTable
CREATE TABLE "SigilveinReading" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "spreadSlug" TEXT NOT NULL,
    "spreadTitle" TEXT NOT NULL,
    "castMode" TEXT NOT NULL DEFAULT 'random',
    "shadowMode" TEXT NOT NULL DEFAULT 'standard',
    "displayMode" TEXT NOT NULL DEFAULT 'terminal',
    "question" TEXT,
    "intention" TEXT,
    "castRunes" JSONB NOT NULL,
    "summary" TEXT,
    "journalNotes" TEXT,
    "tags" JSONB,
    "isPrivate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SigilveinReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SigilveinReading_userId_idx" ON "SigilveinReading"("userId");

-- CreateIndex
CREATE INDEX "SigilveinReading_userId_createdAt_idx" ON "SigilveinReading"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "SigilveinReading_spreadSlug_idx" ON "SigilveinReading"("spreadSlug");

-- AddForeignKey
ALTER TABLE "SigilveinReading" ADD CONSTRAINT "SigilveinReading_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
