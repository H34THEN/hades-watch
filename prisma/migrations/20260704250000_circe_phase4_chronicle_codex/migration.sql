-- AlterTable
ALTER TABLE "CirceUserSettings" ADD COLUMN "defaultReviewMode" TEXT NOT NULL DEFAULT 'cards';
ALTER TABLE "CirceUserSettings" ADD COLUMN "defaultChronicleMode" TEXT NOT NULL DEFAULT 'journal';
ALTER TABLE "CirceUserSettings" ADD COLUMN "hudOutlineStyle" TEXT NOT NULL DEFAULT 'oracle';
ALTER TABLE "CirceUserSettings" ADD COLUMN "hudDensity" TEXT NOT NULL DEFAULT 'balanced';
ALTER TABLE "CirceUserSettings" ADD COLUMN "hudGlow" TEXT NOT NULL DEFAULT 'standard';
ALTER TABLE "CirceUserSettings" ADD COLUMN "strandStyle" TEXT NOT NULL DEFAULT 'beads';
ALTER TABLE "CirceUserSettings" ADD COLUMN "colorBeadShape" TEXT NOT NULL DEFAULT 'circle';
ALTER TABLE "CirceUserSettings" ADD COLUMN "entryCardStyle" TEXT NOT NULL DEFAULT 'signal_card';
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterEnabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterStyle" TEXT NOT NULL DEFAULT 'quiet_oracle';
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterAnimation" TEXT NOT NULL DEFAULT 'subtle';
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterFrequency" TEXT NOT NULL DEFAULT 'balanced';
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterHome" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterReflection" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterRegulation" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CirceUserSettings" ADD COLUMN "circeSpecterDisplay" TEXT NOT NULL DEFAULT 'glyph';
