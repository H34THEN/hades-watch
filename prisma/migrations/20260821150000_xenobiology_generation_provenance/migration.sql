-- Xenobiology Phase 5: generation provenance on private field records
ALTER TABLE "XenobiologyRecord" ADD COLUMN "generatorVersion" TEXT;
ALTER TABLE "XenobiologyRecord" ADD COLUMN "generationRecipe" JSONB;
ALTER TABLE "XenobiologyRecord" ADD COLUMN "generationResultSchemaVersion" TEXT;
ALTER TABLE "XenobiologyRecord" ADD COLUMN "generationProvenance" JSONB;
ALTER TABLE "XenobiologyRecord" ADD COLUMN "generationProvenanceStatus" TEXT;

CREATE INDEX "XenobiologyRecord_generatorVersion_idx" ON "XenobiologyRecord"("generatorVersion");
