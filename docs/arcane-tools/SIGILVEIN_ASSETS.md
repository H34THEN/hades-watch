# SIGILVEIN Assets

## Rune images (EVA Theme)

### Source (authoring)

```txt
src/components/sigilvein_runes/eva_theme_runes/
```

Original filenames may use alternate spellings (e.g. `kaunaz.PNG` → `kenaz`, `algez.PNG` → `algiz`).

### Public runtime path

```txt
public/assets/arcane-tools/sigilvein/runes/eva-theme/[rune-slug].png
```

URL:

```txt
/assets/arcane-tools/sigilvein/runes/eva-theme/[rune-slug].png
```

### Required slugs (24)

`fehu`, `uruz`, `thurisaz`, `ansuz`, `raidho`, `kenaz`, `gebo`, `wunjo`, `hagalaz`, `nauthiz`, `isa`, `jera`, `eihwaz`, `perthro`, `algiz`, `sowilo`, `tiwaz`, `berkano`, `ehwaz`, `mannaz`, `laguz`, `ingwaz`, `dagaz`, `othala`

### Spec

- Source size: **512×512** transparent PNG
- UI render sizes: **48, 96, 144, 256, 512** (same file, CSS/Next Image resize)
- Missing assets: Unicode glyph HUD fallback (no broken images)

### Prepare / validate

```bash
npm run assets:sigilvein
```

Copies normalized PNGs from source to `public/…/eva-theme/` and reports missing/extra files.

Strict mode (fail on missing):

```bash
npm run assets:sigilvein -- --strict
```

### Code

- Manifest: `src/lib/arcane-tools/sigilvein/assets.ts`
- Component: `SigilveinRuneIcon` — PNG + fallback, Shadow Signal via border (not rotation)

### Replace images later

1. Drop updated PNGs in source folder (or directly in public eva-theme folder)
2. Run `npm run assets:sigilvein`
3. Rebuild — no code changes required if slugs unchanged

---

## Casting surface backgrounds

Built-in CSS backgrounds (no image files):

- `black-glass-terminal` (default)
- `bone-stone-table`
- `oracle-violet-grid`
- `black-clinic-green-mat`
- `foundry-bronze-slab`
- `styx-rat-graffiti-table`
- `dead-index-archive-cloth`
- `solid-low-stim`

Custom options (localStorage MVP):

- Safe image URL
- Local file upload (PNG/JPEG/WebP, max 2 MB) stored as data URL in browser only

Settings: `/arcane-tools/sigilvein/settings`

Components: `SigilveinCastingSurface`, `SigilveinBackgroundPicker`, `SigilveinScatterCast`

### Upload safety

- Private to browser (localStorage)
- No SVG
- Max 2 MB
- User warned not to use sensitive URLs
- Dim overlay toggle for text contrast

### Scatter cast

Runes scatter on the casting surface, then sort into spread layout. Decorative scatter rotation is not “reversed” orientation — Clear/Shadow Signal remains badge + meaning only.

Reduced motion / scatter off: sorted layout only.
