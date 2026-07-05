# CIRCE HUD Customization

Route: `/arcane-tools/circe/settings/display`

Settings on `CirceUserSettings`:

| Field | Options |
|-------|---------|
| hudOutlineStyle | oracle, terminal, labyrinth, underworld, minimal, soft_glass |
| hudDensity | minimal, balanced, dense |
| hudGlow | off, soft, standard, high |
| strandStyle | beads, thread, bars, blanket, list |
| colorBeadShape | circle, hex, diamond, square, pill |
| entryCardStyle | signal_card, journal_page, hud_panel, codex_card, minimal |

Helper: `src/lib/circe/display-settings.ts` — `resolveDisplaySettings()` applies low-stimulation overrides (glow off, list strand fallback).

See also: [CIRCE_LOW_STIMULATION_MODE.md](./CIRCE_LOW_STIMULATION_MODE.md)
