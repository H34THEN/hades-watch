# 0RVCL3 Data Model

## Static deck (78 cards)

Deck content lives in:

```txt
docs/arcane-tools/0RVCL3_TAROT_DECK.md   ← canonical source
src/lib/arcane-tools/0rvcl3-deck.generated.ts   ← generated
```

Regenerate:

```bash
npm run generate:0rvcl3-deck
```

Validate:

```bash
npm run db:seed:0rvcl3
```

## Saved readings (Prisma)

`OracleReading` stores private user readings:

- `spreadSlug`, `spreadTitle`, `question`, `reversalMode`, `renderMode`
- `cards` (JSON) — position, slug, `orientation` (`upright` | `reversed`), `reversed` boolean (legacy)
- `notes` — optional private note
- `deletedAt` — soft delete

All queries are user-scoped. No public sharing in MVP.

## Settings (localStorage)

Key: `0rvcl3-settings-v1`

Reversal default, render mode, animation, safety reminder visibility.

## Deck status

Settings page shows deck validation: 78 total (22 Major, 14 per suit), source MD, generated TS.

## Export

`exportOracleReadings` — JSON export schema `hades-watch-oracle-readings` v1, user-scoped, explicit action on settings page.
