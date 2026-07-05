# 0RVCL3 Reader

Hades Watch tarot terminal at `/arcane-tools/0rvcl3`.

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/0rvcl3` | Home |
| `/arcane-tools/0rvcl3/read` | Spread selection, shuffle, draw |
| `/arcane-tools/0rvcl3/read/[readingId]` | Saved reading detail |
| `/arcane-tools/0rvcl3/deck` | Full deck browser |
| `/arcane-tools/0rvcl3/deck/[cardSlug]` | Card detail |
| `/arcane-tools/0rvcl3/history` | Private saved readings |
| `/arcane-tools/0rvcl3/settings` | Local reader settings |

Aliases: `/arcane-tools/orvcl3`, `/arcane-tools/tarot`

## Flow

1. Choose spread (Three Signal, Gate/Shadow/Key, Body/Signal/Path)
2. Optional question/intention
3. Reversal mode (off / on / optional)
4. Shuffle & draw — no duplicate cards per reading
5. View interpretation with safety disclaimer
6. Optionally save privately (authenticated)

## Settings

Local reader preferences (reversal default, render mode, animation, safety reminder).

**Deck Status** — validation strip showing 78-card breakdown, source MD path, and generated TS path.

**Export Saved Readings** — explicit JSON export of the user's private saved readings (`hades-watch-oracle-readings` v1).

## Saved readings

- Private to the authenticated user
- Edit private notes on saved reading detail
- Delete saved reading
- Export via settings (JSON, user-scoped)

## Render modes

Terminal, Shrine, Dossier, Journal — presentation only; meanings unchanged.

## Code

- `src/components/arcane-tools/*` — UI
- `src/lib/arcane-tools/0rvcl3-reading.ts` — shuffle/draw
- `src/lib/arcane-tools/0rvcl3-actions.ts` — save/delete/export
- `src/lib/arcane-tools/0rvcl3-deck-status.ts` — deck validation
