-- CreateTable
CREATE TABLE "GlitchLexiconTerm" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "normalizedTerm" TEXT,
    "displayTerm" TEXT,
    "shortDefinition" TEXT NOT NULL,
    "longDefinition" TEXT,
    "category" TEXT NOT NULL,
    "tags" JSONB,
    "variants" JSONB,
    "examples" JSONB,
    "firstSeenApprox" TEXT,
    "platformContext" JSONB,
    "riskLevel" TEXT NOT NULL DEFAULT 'low',
    "safetyNote" TEXT,
    "usageNote" TEXT,
    "originNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "sourceType" TEXT NOT NULL DEFAULT 'seed',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlitchLexiconTerm_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GlitchLexiconChange" (
    "id" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "changeType" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "context" TEXT,
    "observedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sourceNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GlitchLexiconChange_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GlitchLexiconSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "submittedTerm" TEXT NOT NULL,
    "suggestedMeaning" TEXT NOT NULL,
    "category" TEXT,
    "variants" JSONB,
    "contextNote" TEXT,
    "whyItMatters" TEXT,
    "safetyConcern" TEXT,
    "consentToReview" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "reviewNote" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "mergedTermId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlitchLexiconSubmission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GlitchLexiconTerm_slug_key" ON "GlitchLexiconTerm"("slug");
CREATE INDEX "GlitchLexiconTerm_category_idx" ON "GlitchLexiconTerm"("category");
CREATE INDEX "GlitchLexiconTerm_status_idx" ON "GlitchLexiconTerm"("status");
CREATE INDEX "GlitchLexiconTerm_riskLevel_idx" ON "GlitchLexiconTerm"("riskLevel");
CREATE INDEX "GlitchLexiconChange_termId_observedAt_idx" ON "GlitchLexiconChange"("termId", "observedAt");
CREATE INDEX "GlitchLexiconChange_observedAt_idx" ON "GlitchLexiconChange"("observedAt");
CREATE INDEX "GlitchLexiconSubmission_userId_createdAt_idx" ON "GlitchLexiconSubmission"("userId", "createdAt");
CREATE INDEX "GlitchLexiconSubmission_status_idx" ON "GlitchLexiconSubmission"("status");

ALTER TABLE "GlitchLexiconChange" ADD CONSTRAINT "GlitchLexiconChange_termId_fkey" FOREIGN KEY ("termId") REFERENCES "GlitchLexiconTerm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GlitchLexiconSubmission" ADD CONSTRAINT "GlitchLexiconSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GlitchLexiconSubmission" ADD CONSTRAINT "GlitchLexiconSubmission_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
