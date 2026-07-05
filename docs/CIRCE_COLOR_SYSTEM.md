# CIRCE Color System

## Picker (Phase 2)

- Hue, saturation, brightness sliders
- Live preview orb + field panel
- HEX input + native color fallback
- Seeded presets
- User-scoped recent colors (latest 8–12 unique hex values)

## Traits (`src/lib/circe/color-traits.ts`)

Stored on save: `colorHex`, `colorHue`, `colorSaturation`, `colorValue`, `colorFamily`, `colorTemperature`, `colorBrightnessLabel`, `colorSaturationLabel`

### Family (hue + saturation)

- gray: saturation < 0.15
- red: 0–15°, 345–360°
- orange, yellow, green, cyan, blue, purple, pink

### Temperature

warm (red/orange/yellow/pink) · cool (green/cyan/blue/purple) · neutral (gray/low sat)

### Brightness (value)

dark · dim · balanced · bright

### Saturation

muted · soft · vivid

No universal emotion meanings are shown in UI.

## Color strands (Phase 3)

Chronological bead timeline at `/arcane-tools/circe/strands`. Beads use saved `colorHex`; trait labels appear in accessible descriptions only. See [CIRCE_COLOR_STRANDS.md](./CIRCE_COLOR_STRANDS.md).
