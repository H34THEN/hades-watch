-- AlterTable
ALTER TABLE "CirceEntry" ADD COLUMN "emotionL1" TEXT;
ALTER TABLE "CirceEntry" ADD COLUMN "emotionL2" TEXT;
ALTER TABLE "CirceEntry" ADD COLUMN "emotionL3" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CirceEmotionTaxonomy_l1_l2_l3_key" ON "CirceEmotionTaxonomy"("l1", "l2", "l3");
