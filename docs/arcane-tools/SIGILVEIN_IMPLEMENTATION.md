# SIGILVEIN — Implementation notes

Canonical routes (2026-07-12):

| Route | Purpose |
|-------|---------|
| `/arcane-tools/sigilvein` | Landing hub |
| `/arcane-tools/sigilvein/read` | Casting flow (spread → question → shuffle → result) |
| `/arcane-tools/sigilvein/daily` | Daily Glyph |
| `/arcane-tools/sigilvein/runes` | Glyph Index |
| `/arcane-tools/sigilvein/ledger` | Signal Ledger |
| `/arcane-tools/sigilvein/settings` | Preferences |
| `/arcane-tools/sigilvein/reading/[readingId]` | Saved reading detail |

## Open the Vein fix

**Root cause:** `/arcane-tools/sigilvein/read` without `?spread=` entered `step=spread`, which redirected back to the landing page.

**Fix:** Removed redirect loop. Spread selection now renders inline on `/read`. Landing CTA links to `/arcane-tools/sigilvein/read?spread=single-glyph`.

## Layout

- Desktop: hero + action cards left; compact grey safety rail right (`SigilveinSafetyPanel`)
- Mobile: safety chip + collapsible disclosure (`SigilveinSafetyDisclosure`) after primary actions

## Theme system

- Registry: `src/lib/arcane-tools/sigilvein/themes.ts`
- Dropdown: `SigilveinThemeSelect` (settings + cast screen)
- Context: `SigilveinThemeProvider` with live `setRuneTheme()` (no full page reload)
- Default unlocked: **EVA Theme**, **K0R3_V31NS**

## Persistence

- User preference: `localStorage` key via `runeImageTheme` in SIGILVEIN settings
- Saved readings: `themeSlug` on reading payload / DB row

See also: [SIGILVEIN_THEME_SYSTEM.md](./SIGILVEIN_THEME_SYSTEM.md), [SIGILVEIN_ROUTE_AUDIT.md](./SIGILVEIN_ROUTE_AUDIT.md), [SIGILVEIN_UI_POLISH.md](./SIGILVEIN_UI_POLISH.md)
