# PWA / Android launcher icons (Phase 0 scaffold)

Phase 0 ships lightweight SVG icons for browser install metadata. **PNG launcher sizes are still required** before Play Store / TWA release.

## Present

- `icon.svg` — general-purpose PWA icon
- `icon-maskable.svg` — maskable-safe variant (extra padding for adaptive crops)

## Pending before Android release

Generate from final brand art (see `/home/heathen/Projects/hades-watch-android/android-app-assets/launcher-icons/`):

| File | Size | Purpose |
|------|------|---------|
| `icon-192.png` | 192×192 | PWA / launcher |
| `icon-512.png` | 512×512 | PWA splash / launcher |
| `icon-512-maskable.png` | 512×512 | Android adaptive icon safe zone |

After PNGs exist, add them to `public/manifest.webmanifest` and keep SVG entries for modern browsers.

Do not commit large uncompressed source art here — use `hades-watch-android-assets` for heavy files.
