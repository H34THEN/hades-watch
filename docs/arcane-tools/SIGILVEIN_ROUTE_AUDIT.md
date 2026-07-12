# SIGILVEIN Route Audit

**Date:** 2026-07-12

## Canonical cast route

`/arcane-tools/sigilvein/read?spread={slug}`

**Alias (redirect only):** `/arcane-tools/sigilvein/cast`

- `/cast` → `/read?spread=single-glyph`
- `/cast?spread=gate-check` → `/read?spread=gate-check`
- Preserves query params: `theme`, `runeTheme`, `size`, `bg`, `view`, `step`, `clean`

Query params on `/read`:

- `spread` — required for casting (e.g. `single-glyph`, `underworld-thread`, `norn-trace`)
- `step` — `question` (default when spread set), `shuffle`, `cast-visual`, `result`

## Landing CTAs

| CTA | Route | Status |
|-----|-------|--------|
| Daily Glyph | `/arcane-tools/sigilvein/daily` | OK |
| Open the Vein | `/arcane-tools/sigilvein/read?spread=single-glyph` | Fixed (was redirect loop) |
| Glyph Index | `/arcane-tools/sigilvein/runes` | OK |
| Signal Ledger | `/arcane-tools/sigilvein/ledger` | OK |
| Settings | `/arcane-tools/sigilvein/settings` | OK |
| Casting Patterns | `/arcane-tools/sigilvein/read?spread={slug}` | OK (`SigilveinSpreadPicker linkMode`) |

## Broken behavior fixed

1. `/read` without spread redirected to landing → now shows spread picker on `/read`
2. `goTo("spread")` redirected to landing → now clears spread on `/read`

## Breadcrumb fix

Landing page `OracleShell` back link now points to `/arcane-tools` (not self-referential `/arcane-tools/sigilvein`).

## Cast alias (2026-07-12)

File: `src/app/arcane-tools/sigilvein/cast/page.tsx`

Server redirect only — no duplicate cast UI.
