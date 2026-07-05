# SIGILVEIN Signal Ledger

Private saved casts for the signed-in user only.

## Route

- `/arcane-tools/sigilvein/ledger`
- Alias: `/arcane-tools/sigilvein/history` → `/ledger`

## Features (v2)

- Search: question, intention, rune name, Hades Watch title, journal notes, tags
- Filters: spread, cast mode, shadow count, tag
- Sort: newest, oldest, spread, rune count
- Views: list, grid, compact
- 48px rune icon chips per entry
- Open detail, export, **Burn Fragment** (soft delete via `deletedAt`)

## Privacy

- *Signal Ledger entries are private by default.*
- User-scoped; not public, not searchable by other users
- Not shared to profile, world, or feed

## Tags

Quick tags: body, dream, work, grief, project, relationship, threshold, recovery, writing, tabletop, ritual, daily — plus custom tags on reading detail.

## Code

- `src/components/arcane-tools/sigilvein/SigilveinLedgerClient.tsx`
- `src/lib/arcane-tools/sigilvein/queries.ts` — `listSigilveinReadingsForUser`, `sigilveinReadingToLedger`
