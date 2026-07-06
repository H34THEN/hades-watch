# SIGILVEIN Settings

Local preferences are stored in the browser under `sigilvein-settings-v5` (migrates from v4, v3, v2, v1).

## Settings page

`/arcane-tools/sigilvein/settings` — full preference form (`SigilveinSettingsForm`).

## Daily page quick settings

`/arcane-tools/sigilvein/daily` — collapsible **Glyph Settings** panel (`SigilveinDailyGlyphSettings`):

- Rune image theme
- Casting background
- Rune cast size
- Dim background overlay
- Scatter cast animation
- Glyph fallback toggle
- Link to full settings

## Cast visual inline settings

During the cast visual step, the same casting preferences (background, rune size, dim overlay) are available without leaving the flow.

## Key settings (v5)

| Key | Default | Notes |
|-----|---------|-------|
| `runeCastSize` | `medium` | Cast surface stone size: small (72), medium (96), large (120), max (144) |
| `castingBackgroundSlug` | `black-glass-terminal` | Built-in, asset, custom-url, or custom-upload |
| `dimBackground` | `true` | Dim overlay for busy backgrounds |
| `scatterAnimation` | `true` | When on, uses cast visual step with manual Organize; off skips to result |
| `scatterAnimation` + reduced motion | — | Static scatter; no auto-sort |
| `forceGlyphFallback` | `false` | Unicode glyphs instead of PNG runes |
| `runeImageTheme` | `eva-theme` | See `SIGILVEIN_THEMES.md` |

## Migration

`loadSigilveinSettings()` merges stored JSON with `DEFAULT_SIGILVEIN_SETTINGS`, so new v5 fields (`runeCastSize`) receive defaults without breaking existing users.

## Code

- `src/lib/arcane-tools/sigilvein/settings.ts` — load/save, labels, `runeCastSizePx()`
- `src/lib/arcane-tools/sigilvein/types.ts` — `SIGILVEIN_SETTINGS_KEY`, types
