# SIGILVEIN Reader

SIGILVEIN is a Hades Watch Arcane Tool for Elder Futhark-inspired rune casting: symbolic, reflective, private-by-default.

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/sigilvein` | Landing |
| `/arcane-tools/sigilvein/read` | Guided 6-step cast flow |
| `/arcane-tools/sigilvein/runes` | Glyph archive (24 runes) |
| `/arcane-tools/sigilvein/runes/[slug]` | Rune detail |
| `/arcane-tools/sigilvein/ledger` | Private saved readings |
| `/arcane-tools/sigilvein/reading/[readingId]` | Saved reading detail |
| `/arcane-tools/sigilvein/settings` | Local preferences |

Aliases: `/arcane-tools/glyphvein`, `/arcane-tools/runes`, `/arcane-tools/glyphs` → SIGILVEIN home.

## Cast flow

1. Choose casting pattern (spread)
2. Question / intention (optional)
3. Cast options (mode, shadow, display, animation)
4. Open the vein (cast)
5. Signal return (results)
6. Save / notes / export

## Cast modes

- **Random** — crypto-safe draw, no duplicate runes per cast
- **Manual** — user picks rune + Clear/Shadow per position
- **Daily seeded** — deterministic per user + local date + spread (session-stored; not fate)

## Orientation

SIGILVEIN uses **Clear Signal** (`upright`) and **Shadow Signal** (`shadow`). Shadow is not visual rotation.

Shadow probabilities: off 0%, gentle 20%, standard 35%, deep-shadow 50%.

## Code layout

- `src/lib/arcane-tools/sigilvein/` — types, runes, spreads, casting, assets, summary, export, settings, queries, reading
- `src/lib/actions/sigilvein.ts` — save, update notes, delete
- `src/components/arcane-tools/sigilvein/` — UI components

Motto: *The glyph is not the command. The signal is not the cage. The vein returns what is buried.*

## Phase 2 (assets + scatter)

- EVA-theme 512×512 PNG runes at `/assets/arcane-tools/sigilvein/runes/eva-theme/`
- `npm run assets:sigilvein` — copy/validate from source folder
- Scatter cast visual → sort into spread pattern → text reading output
- Built-in + custom casting surface backgrounds (localStorage)
- See `docs/arcane-tools/SIGILVEIN_ASSETS.md`
