# GL1TCH LEXICON — Data Model

## Prisma models

### `GlitchLexiconTerm`

Published glossary entry.

| Field | Notes |
|-------|-------|
| `slug` | Unique URL key |
| `term`, `normalizedTerm`, `displayTerm` | Surface forms |
| `shortDefinition`, `longDefinition` | Archive definitions |
| `category` | Category slug |
| `tags`, `variants`, `examples`, `platformContext` | JSON arrays/objects |
| `riskLevel` | `low`, `contextual`, `sensitive`, `restricted`, `blocked` |
| `safetyNote`, `usageNote`, `originNote` | Guardrail copy |
| `status` | `active`, `archived`, `needs_review`, `rejected`, `merged` |
| `sourceType` | `seed` or `submission` |

### `GlitchLexiconChange`

Timeline entry for term mutations.

| Field | Notes |
|-------|-------|
| `changeType` | `new_term`, `meaning_shift`, `variant_added`, `platform_context_changed`, `risk_level_changed`, `archived`, `merged` |
| `summary`, `context`, `observedAt`, `sourceNote` | Audit trail |

### `GlitchLexiconSubmission`

User-suggested term awaiting review.

| Field | Notes |
|-------|-------|
| `submittedTerm`, `suggestedMeaning` | Required submission fields |
| `category`, `variants`, `contextNote`, `whyItMatters`, `safetyConcern` | Optional context |
| `status` | `pending`, `approved`, `rejected`, `needs_revision`, `merged` |
| `reviewNote`, `reviewedById`, `reviewedAt`, `mergedTermId` | Review metadata |

## Migration

`prisma/migrations/20260704290000_glitch_lexicon/migration.sql`

## Seed

```bash
npm run db:seed:gl1tch-lexicon
```

Upserts terms and creates initial `new_term` change rows when missing.
