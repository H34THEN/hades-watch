# SIGILVEIN Assets

## Multi-theme rune images

SIGILVEIN supports multiple rune image themes. See `docs/arcane-tools/SIGILVEIN_THEMES.md`.

### Filename convention

```txt
[nameoftheme]_[runename].png
```

Examples:

- EVA (no prefix): `fehu.PNG`, `kaunaz.PNG` → `kenaz.png`
- k0r3_v31ns: `pomegranate_fehu.png`, `pomegranate_othala.png`

### Theme runtime paths

| Theme slug | Public path |
|------------|-------------|
| `eva-theme` | `public/assets/arcane-tools/sigilvein/runes/eva-theme/[slug].png` |
| `k0r3-v31ns` | `public/assets/arcane-tools/sigilvein/runes/k0r3-v31ns/[slug].png` |
| `black-clinic` | `…/black-clinic/` (placeholder) |
| `oracular-circuit` | `…/oracular-circuit/` (placeholder) |
| `daedalus-foundry` | `…/daedalus-foundry/` (placeholder) |
| `styx-rat` | `…/styx-rat/` (placeholder) |
| `dead-index` | `…/dead-index/` (placeholder) |
| `underwatch` | `…/underwatch/` (placeholder) |

### Source folders

```txt
src/components/sigilvein_runes/eva_theme_runes/
src/components/sigilvein_runes/pomegranate_theme_runes/
src/components/sigilvein_runes/black_clinic_theme_runes/      # placeholder
src/components/sigilvein_runes/oracular_circuit_theme_runes/
src/components/sigilvein_runes/daedalus_foundry_theme_runes/
src/components/sigilvein_runes/styx_rat_theme_runes/
src/components/sigilvein_runes/dead_index_theme_runes/
src/components/sigilvein_runes/underwatch_theme_runes/
```

Future prefixes: `blackclinic_`, `oracular_`, `daedalus_`, `styxrat_`, `deadindex_`, `underwatch_`

---

## Rune images (EVA Theme — default)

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

Copies normalized PNGs for **active** themes (`eva-theme`, `k0r3-v31ns`). Placeholder themes report status but do not fail the build.

Strict mode (fail on missing):

```bash
npm run assets:sigilvein -- --strict
```

### Code

- Registry: `src/lib/arcane-tools/sigilvein/themes.ts`
- Manifest: `src/lib/arcane-tools/sigilvein/assets.ts`
- Slug normalize: `src/lib/arcane-tools/sigilvein/rune-slug-normalize.ts`
- Component: `SigilveinRuneIcon` — theme-aware PNG + EVA/glyph fallback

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
