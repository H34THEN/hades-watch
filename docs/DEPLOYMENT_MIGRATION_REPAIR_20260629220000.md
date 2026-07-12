# Migration repair — `20260629220000_expanded_mmo_play_functions`

**Date:** 2026-07-12  
**Environment:** Local dev DB repaired; production VPS steps documented below.

## Failed migration

| Field | Value |
|-------|-------|
| Name | `20260629220000_expanded_mmo_play_functions` |
| Error | `42710` — `type "MmoPlayActionType" already exists` |
| Prisma code | P3009 / P3018 (blocks later migrations) |

## Root cause

The migration ran partially (or objects were created manually / via an earlier attempt), then Prisma retried and failed on the first `CREATE TYPE`. Prisma recorded the migration as **failed** even though the schema objects were already present.

## Evidence checked (safe to mark applied)

Before resolving, confirm objects from `prisma/migrations/20260629220000_expanded_mmo_play_functions/migration.sql` exist:

```sql
-- Enum exists
SELECT typname FROM pg_type WHERE typname = 'MmoPlayActionType';

-- Core tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'MmoPlayFunction',
    'MmoPlayablePrompt',
    'MmoPlayableSubmission'
  );

-- RewardSourceType includes play_prompt
SELECT enumlabel
FROM pg_enum e
JOIN pg_type t ON e.enumtypid = t.oid
WHERE t.typname = 'RewardSourceType'
ORDER BY enumlabel;
```

Local inspection (2026-07-12): all checks passed — enums, tables, indexes, FKs, and `play_prompt` enum value present.

## Command used

```bash
npx prisma migrate resolve --applied 20260629220000_expanded_mmo_play_functions
npm run db:deploy
```

## Pending migrations applied after resolve (local)

After clearing the failed migration blocker, these applied cleanly on local dev:

- `20260704240000_circe_phase3_body_strands`
- `20260704250000_circe_phase4_chronicle_codex`
- `20260704260000_circe_phase5_regulation_support`
- `20260704280000_oracle_reading_0rvcl3`
- `20260704290000_glitch_lexicon`
- `20260705010000_auxiliary_panzer`
- `20260705020000_auxiliary_panzer_phase2`
- `20260705030000_sigilvein_reading`
- `20260705120000_sigilvein_rune_themes`
- `20260707140000_dice_against_the_fates`
- `20260711140000_asclepian_atlas`

### Local-only additional resolves

The local dev database had additional partially-applied migrations (objects present, Prisma record missing/failed). These were also marked applied after object verification:

- `20260704120000_reward_grants`
- `20260704140000_mission_submission_needs_revision`
- `20260704180000_onboarding_progress`
- `20260704210000_volunteer_help_exchange`
- `20260704220000_circe_arcane_tools`
- `20260704230000_circe_emotion_taxonomy_phase2`

**Production note:** Only run `resolve --applied` for migrations where DB evidence confirms objects already exist. Do not blanket-resolve on production without inspection.

## Final migrate status (local)

```text
43 migrations found
Database schema is up to date!
```

## Production VPS procedure

```bash
cd /opt/hades-watch-next
git pull

npx prisma migrate status

# Read-only inspection (adjust connection as needed)
# Confirm MmoPlayActionType + MmoPlayFunction tables exist before resolving.

npx prisma migrate resolve --applied 20260629220000_expanded_mmo_play_functions
npx prisma migrate status
npm run db:deploy
npm run db:generate
npm run build
sudo systemctl restart hades-watch-next
curl -s https://hadeswatch.com/api/health
```

Optional after deploy:

```bash
npm run db:seed:dice   # idempotent Dice badges/loot seed
```

## Do not use

- `prisma migrate reset`
- Destructive SQL / dropping `_prisma_migrations` rows manually
- Deleting migration folders from the repo

## If another migration fails on production

1. Read the full error from `npm run db:deploy`.
2. Inspect `_prisma_migrations.logs` for that migration name.
3. Compare failed SQL objects against live DB.
4. If objects exist → `prisma migrate resolve --applied <name>`.
5. If objects are missing → fix SQL/DB manually or contact operator; do **not** reset.
