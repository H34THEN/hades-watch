-- AlterTable
ALTER TABLE "CirceEntry" ADD COLUMN "sourceEntryId" TEXT;
ALTER TABLE "CirceEntry" ADD COLUMN "helpfulnessRating" TEXT;
ALTER TABLE "CirceEntry" ADD COLUMN "helpfulnessNote" TEXT;
ALTER TABLE "CirceEntry" ADD COLUMN "beforeIntensity" INTEGER;
ALTER TABLE "CirceEntry" ADD COLUMN "afterIntensity" INTEGER;
ALTER TABLE "CirceEntry" ADD COLUMN "supportTags" JSONB;

CREATE INDEX "CirceEntry_userId_sourceEntryId_idx" ON "CirceEntry"("userId", "sourceEntryId");
