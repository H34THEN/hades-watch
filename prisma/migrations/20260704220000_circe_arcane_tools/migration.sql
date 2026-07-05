-- CreateEnum
CREATE TYPE "CirceEntryMode" AS ENUM ('BODY_CHECKIN', 'REGULATION', 'QUICK_NOTE');

-- CreateEnum
CREATE TYPE "CirceEntrySource" AS ENUM ('WEB', 'DEVICE', 'ANDROID');

-- CreateTable
CREATE TABLE "CirceEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "localDate" TEXT,
    "entryMode" "CirceEntryMode" NOT NULL DEFAULT 'BODY_CHECKIN',
    "source" "CirceEntrySource" NOT NULL DEFAULT 'WEB',
    "sourceDeviceId" TEXT,
    "externalEntryId" TEXT,
    "bodyArea" TEXT,
    "bodySensation" TEXT,
    "intensity" INTEGER,
    "emotionalTone" TEXT,
    "secondaryEmotionTags" JSONB,
    "colorHex" TEXT,
    "colorHue" FLOAT,
    "colorSaturation" FLOAT,
    "colorValue" FLOAT,
    "colorFamily" TEXT,
    "colorTemperature" TEXT,
    "colorBrightnessLabel" TEXT,
    "colorSaturationLabel" TEXT,
    "note" TEXT,
    "reflection" TEXT,
    "regulationType" TEXT,
    "regulationDurationSec" INTEGER,
    "regulationCompleted" BOOLEAN,
    "regulationSteps" INTEGER,
    "regulationRounds" INTEGER,
    "regulationPaceMs" INTEGER,
    "photoAttached" BOOLEAN NOT NULL DEFAULT false,
    "photoId" TEXT,
    "photoPath" TEXT,
    "photoConsent" BOOLEAN NOT NULL DEFAULT false,
    "photoTrainingOk" BOOLEAN NOT NULL DEFAULT false,
    "privateLocked" BOOLEAN NOT NULL DEFAULT true,
    "trainingOk" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CirceEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CirceEmotionTaxonomy" (
    "id" TEXT NOT NULL,
    "l1" TEXT NOT NULL,
    "l1Description" TEXT,
    "l2" TEXT NOT NULL,
    "l2Description" TEXT,
    "l3" TEXT NOT NULL,
    "l3Description" TEXT,
    "colorPlaceholder" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "CirceEmotionTaxonomy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CirceColorPreset" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "hex" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "CirceColorPreset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CirceRegulationTool" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "steps" JSONB,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CirceRegulationTool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CirceUserSettings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "soundCuesEnabled" BOOLEAN NOT NULL DEFAULT false,
    "reducedMotion" BOOLEAN NOT NULL DEFAULT false,
    "lowStimulationMode" BOOLEAN NOT NULL DEFAULT false,
    "defaultPrivacy" TEXT NOT NULL DEFAULT 'PRIVATE',
    "deviceSyncEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CirceUserSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CirceEntry_userId_createdAt_idx" ON "CirceEntry"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CirceEntry_userId_localDate_idx" ON "CirceEntry"("userId", "localDate");

-- CreateIndex
CREATE INDEX "CirceEntry_userId_entryMode_idx" ON "CirceEntry"("userId", "entryMode");

-- CreateIndex
CREATE INDEX "CirceEmotionTaxonomy_l1_idx" ON "CirceEmotionTaxonomy"("l1");

-- CreateIndex
CREATE INDEX "CirceEmotionTaxonomy_l2_idx" ON "CirceEmotionTaxonomy"("l2");

-- CreateIndex
CREATE INDEX "CirceEmotionTaxonomy_l3_idx" ON "CirceEmotionTaxonomy"("l3");

-- CreateIndex
CREATE UNIQUE INDEX "CirceRegulationTool_slug_key" ON "CirceRegulationTool"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CirceUserSettings_userId_key" ON "CirceUserSettings"("userId");

-- AddForeignKey
ALTER TABLE "CirceEntry" ADD CONSTRAINT "CirceEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CirceUserSettings" ADD CONSTRAINT "CirceUserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
