# GL1TCH LEXICON

A Hades Watch Arcane Tool for documenting algospeak, leetspeak, platform-coded language, and online speech drift.

**Motto:** Track the signal. Do not weaponize the static.

## Purpose

Media literacy, language history, cultural documentation, accessibility, moderation awareness, and understanding how online speech adapts under platform pressure.

## What this is not

- Not a guide to evade moderation or bypass filters
- Not a harassment toolkit or hate-speech obfuscation guide
- Not a misinformation evasion or platform manipulation manual

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/gl1tch-lexicon` | Glossary home — search, filters, stats |
| `/arcane-tools/gl1tch-lexicon/terms/[slug]` | Term detail |
| `/arcane-tools/gl1tch-lexicon/categories` | Category index |
| `/arcane-tools/gl1tch-lexicon/timeline` | Mutation / change timeline |
| `/arcane-tools/gl1tch-lexicon/suggest` | Submit term for review |
| `/arcane-tools/gl1tch-lexicon/my-submissions` | User submission status |
| `/admin/gl1tch-lexicon` | Admin term review |

**Aliases:** `/arcane-tools/glitch-lexicon`, `/arcane-tools/algospeak`, `/arcane-tools/dead-letters`

## Access

Approved operatives only (`requireApprovedAuth`), consistent with other Arcane Tools.

## Code

- `src/app/arcane-tools/gl1tch-lexicon/*` — pages
- `src/components/arcane-tools/Lexicon*.tsx` — UI
- `src/lib/arcane-tools/gl1tch-lexicon-*.ts` — queries, actions, types
- `prisma/seed/gl1tch-lexicon/seed-data.ts` — canonical seed terms
- `prisma/scripts/seed-gl1tch-lexicon.ts` — idempotent seed script

## Related docs

- [GL1TCH_LEXICON_DATA_MODEL.md](GL1TCH_LEXICON_DATA_MODEL.md)
- [GL1TCH_LEXICON_SEED_DATA.md](GL1TCH_LEXICON_SEED_DATA.md)
- [GL1TCH_LEXICON_SAFETY.md](GL1TCH_LEXICON_SAFETY.md)
- [GL1TCH_LEXICON_REVIEW_FLOW.md](GL1TCH_LEXICON_REVIEW_FLOW.md)
