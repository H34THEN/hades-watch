# SIGILVEIN Assets

## Rune images

Directory: `public/assets/arcane-tools/sigilvein/runes/`

Filenames must match rune slugs: `fehu.png`, `uruz.png`, … `othala.png`.

- Source size: **512×512** transparent PNG
- UI renders at 48, 96, 144, 256, and 512 via CSS / Next Image sizing
- Missing assets fall back to Unicode glyph HUD cards (no broken images)

## Helper

`src/lib/arcane-tools/sigilvein/assets.ts` — path resolution, size tokens, `buildRuneAsset()`.

## Component

`SigilveinRuneIcon` — image with `onError` fallback to styled Unicode glyph.

## Future workflow

1. Add transparent PNG files to the runes directory
2. Set `hasCustomImage: true` in asset metadata when file detection is wired (currently false until files exist)
3. No build changes required
