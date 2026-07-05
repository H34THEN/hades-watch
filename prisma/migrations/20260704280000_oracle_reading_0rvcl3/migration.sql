-- CreateTable
CREATE TABLE "OracleReading" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "deckSlug" TEXT NOT NULL DEFAULT '0rvcl3',
    "spreadSlug" TEXT NOT NULL,
    "spreadTitle" TEXT NOT NULL,
    "question" TEXT,
    "reversalMode" TEXT NOT NULL DEFAULT 'optional',
    "renderMode" TEXT NOT NULL DEFAULT 'terminal',
    "cards" JSONB NOT NULL,
    "notes" TEXT,
    "saved" BOOLEAN NOT NULL DEFAULT true,
    "privateLocked" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "OracleReading_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "OracleReading_userId_createdAt_idx" ON "OracleReading"("userId", "createdAt");
CREATE INDEX "OracleReading_userId_deckSlug_idx" ON "OracleReading"("userId", "deckSlug");
CREATE INDEX "OracleReading_userId_spreadSlug_idx" ON "OracleReading"("userId", "spreadSlug");

ALTER TABLE "OracleReading" ADD CONSTRAINT "OracleReading_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
