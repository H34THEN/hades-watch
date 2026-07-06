# SIGILVEIN Casting Surface

The casting surface is the visual field where scattered rune stones appear before the user organizes them into the selected spread pattern.

## Cast visual step layout

Order on `/arcane-tools/sigilvein/read?step=cast-visual`:

1. Selected spread banner
2. **Top control bar** (`SigilveinCastControlBar`) — sticky within the panel
   - Back
   - Cast Glyphs / Scatter Again
   - Organize (disabled until stones are scattered)
   - Read Signal (after organize)
3. **Compact visual settings** (`SigilveinCastVisualSettingsRow`)
   - Casting Background
   - Rune Size
   - Dim background overlay
4. Casting surface (`SigilveinCastingSurface` + `SigilveinScatterCast`)
5. Helper copy while scattered
6. Readable result (inline after Organize, or full result step)

## Manual Organize flow

Previous behavior auto-sorted scattered stones after ~2 seconds. Current behavior:

```txt
idle → Cast Glyphs → scattered (stay) → Organize → sorted → Read Signal
```

- Cast result (rune assignments, orientations, spread positions) is fixed when the vein opens on the shuffle step.
- Scatter placement is **visual only** — decorative rotation and position do not change interpretation.
- Press **Organize** when ready to sort stones into the spread layout and reveal readable output.
- **Scatter Again** re-scatters without rerolling the cast.

## Reduced motion

When animation is off or reduced-motion preferences apply:

- Cast Glyphs shows a static scattered layout (no timed auto-sort).
- Organize transitions directly to the sorted layout (optional short sort state skipped).
- Readable output still appears only after Organize unless scatter cast is disabled in settings.

## Responsive sizing

The casting surface uses viewport-aware CSS in `sigilvein.module.css`:

- Desktop: `min-height: clamp(280px, 48vh, 560px)`, `max-height: min(62vh, 620px)`, aspect ratio 16:9
- Tablet (≤768px): max-height 52vh, aspect ratio 4:3
- Mobile (≤480px): max-height 48vh, aspect ratio 1:1

Controls remain at the top so users do not scroll to find Cast Glyphs.

## Rune size

Cast surface rune sizes (settings key `runeCastSize`, default `medium`):

| Setting | Pixels |
|---------|--------|
| small   | 72     |
| medium  | 96     |
| large   | 120    |
| max     | 144    |

Max matches the previous largest cast/scatter size. Ledger chips and rune index use separate icon sizing.

## Backgrounds

See `docs/arcane-tools/SIGILVEIN_ASSETS.md` for asset paths. Built-in CSS backgrounds, image assets from the backgrounds directory, custom URL, and local upload are supported.

## Components

| File | Role |
|------|------|
| `SigilveinCastControlBar.tsx` | Top action bar |
| `SigilveinCastVisualStep.tsx` | Cast visual step orchestration |
| `SigilveinCastVisualSettingsRow.tsx` | Inline background/size/dim controls |
| `SigilveinCastingSurface.tsx` | Background layers + rune layer |
| `SigilveinScatterCast.tsx` | Scatter/sorted rune placement |

## Saved readings

Replay modes on saved reading detail:

- **Visual Spread** — sorted layout immediately
- **Replay Scatter** — optional animated scatter → auto-organize (visual only; does not recast)

Live cast flow uses manual Organize; replay may auto-organize for convenience.
