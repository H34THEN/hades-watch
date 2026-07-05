# 0RVCL3 Reader

Hades Watch tarot terminal at `/arcane-tools/0rvcl3`.

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/0rvcl3` | Home |
| `/arcane-tools/0rvcl3/read` | Guided reading flow |
| `/arcane-tools/0rvcl3/read?spread=…` | Spread selected → question step |
| `/arcane-tools/0rvcl3/read?spread=…&step=options` | Reading options |
| `/arcane-tools/0rvcl3/read?spread=…&step=shuffle` | Shuffle + draw |
| `/arcane-tools/0rvcl3/read/[readingId]` | Saved reading detail |
| `/arcane-tools/0rvcl3/deck` | Full deck browser |
| `/arcane-tools/0rvcl3/deck/[cardSlug]` | Card detail |
| `/arcane-tools/0rvcl3/history` | Private saved readings |
| `/arcane-tools/0rvcl3/settings` | Local reader settings |

Aliases: `/arcane-tools/orvcl3`, `/arcane-tools/tarot`

## Guided flow (Phase 2)

1. **Choose Spread** — `/read` shows spread cards only; selecting navigates forward
2. **Question / Thought** — optional input with Continue / Skip
3. **Reading Options** — reversal, render mode, animation
4. **Shuffle + Draw** — shuffle then draw with one primary CTA per step
5. **Reveal Reading** — orientation stored at draw time
6. **Save / Notes** — optional private save

Selected spread banner appears on steps 2–4 with Change Spread link.

## Reversal modes

| Mode | Behavior |
|------|----------|
| No Reversals (`off`) | All cards upright |
| Random Reversals (`on`) | Each card independently upright or reversed |
| Use Default (`optional`) | Uses saved settings default; random per card unless default is off |

Orientation is generated once at draw and stored on each card (`orientation` + `reversed`).

## Spreads

- Three Signal Spread (3)
- Gate / Shadow / Key (3)
- Body / Signal / Path (3)
- The Underwatch Cross (5)

## Settings

Local reader preferences (reversal default, render mode, animation, safety reminder).

**Deck Status** — 78-card breakdown, spread count, source MD path, generated TS path.

**Export Saved Readings** — JSON export of private saved readings.

## Saved readings

- Private to the authenticated user
- Edit private notes on saved reading detail
- Delete saved reading
- Old readings without `orientation` default to upright via normalization

## Render modes

Terminal, Shrine, Dossier, Journal — presentation only; meanings unchanged.

## Code

- `src/components/arcane-tools/OracleReadingFlow.tsx` — guided flow
- `src/lib/arcane-tools/0rvcl3-reading.ts` — shuffle/draw/orientation
- `src/lib/arcane-tools/0rvcl3-actions.ts` — save/delete/export
- `src/lib/arcane-tools/0rvcl3-spreads.ts` — spread definitions
