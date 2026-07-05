-- CreateTable
CREATE TABLE "AuxiliaryPanzerCharacter" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "characterName" TEXT NOT NULL,
    "playerName" TEXT,
    "speciesId" TEXT,
    "speciesName" TEXT,
    "classId" TEXT,
    "className" TEXT,
    "subclassName" TEXT,
    "backgroundId" TEXT,
    "backgroundName" TEXT,
    "level" INTEGER NOT NULL DEFAULT 1,
    "experiencePoints" INTEGER,
    "alignment" TEXT,
    "pronouns" TEXT,
    "age" TEXT,
    "height" TEXT,
    "weight" TEXT,
    "appearanceNotes" TEXT,
    "abilityGenerationMethod" TEXT NOT NULL DEFAULT 'manual',
    "abilityScoresJson" JSONB NOT NULL,
    "abilityRollLogJson" JSONB,
    "proficiencyBonus" INTEGER NOT NULL DEFAULT 2,
    "savingThrowProficiencies" JSONB,
    "skillProficiencies" JSONB,
    "skillStatesJson" JSONB,
    "armorClass" INTEGER,
    "initiative" INTEGER,
    "speed" INTEGER,
    "movementJson" JSONB,
    "maxHitPoints" INTEGER,
    "currentHitPoints" INTEGER,
    "temporaryHitPoints" INTEGER,
    "hitDice" TEXT,
    "hitPointLogJson" JSONB,
    "sensesJson" JSONB,
    "languagesJson" JSONB,
    "proficienciesJson" JSONB,
    "toolsJson" JSONB,
    "attacksJson" JSONB,
    "equipmentJson" JSONB,
    "currencyJson" JSONB,
    "classFeaturesJson" JSONB,
    "speciesTraitsJson" JSONB,
    "backgroundFeaturesJson" JSONB,
    "featsJson" JSONB,
    "customFeaturesJson" JSONB,
    "spellcastingJson" JSONB,
    "personalityJson" JSONB,
    "overlayJson" JSONB,
    "avatarJson" JSONB,
    "themeJson" JSONB,
    "exportSettingsJson" JSONB,
    "notes" TEXT,
    "buildStatus" TEXT NOT NULL DEFAULT 'draft',
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AuxiliaryPanzerCharacter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuxiliaryPanzerCharacter_userId_idx" ON "AuxiliaryPanzerCharacter"("userId");
CREATE INDEX "AuxiliaryPanzerCharacter_classId_idx" ON "AuxiliaryPanzerCharacter"("classId");
CREATE INDEX "AuxiliaryPanzerCharacter_speciesId_idx" ON "AuxiliaryPanzerCharacter"("speciesId");
CREATE INDEX "AuxiliaryPanzerCharacter_userId_createdAt_idx" ON "AuxiliaryPanzerCharacter"("userId", "createdAt");
CREATE INDEX "AuxiliaryPanzerCharacter_userId_buildStatus_idx" ON "AuxiliaryPanzerCharacter"("userId", "buildStatus");

-- AddForeignKey
ALTER TABLE "AuxiliaryPanzerCharacter" ADD CONSTRAINT "AuxiliaryPanzerCharacter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
