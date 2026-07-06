# SIGILVEIN Rune Themes

SIGILVEIN supports multiple rune **image themes**. Themes change visuals only — rune meanings, spreads, and safety guardrails are unchanged.

## Active themes

| Slug | Display | Availability |
|------|---------|--------------|
| `eva-theme` | EVA Theme | Default — all users |
| `k0r3-v31ns` | k0r3_v31ns | Unlockable reward |

## k0r3_v31ns

Pomegranate-red SIGILVEIN rune skin threaded through Hades Watch core **signal veins** (myth-tech channels — not biological bloodline or purity framing).

- Unlock key: `sigilvein.theme.k0r3-v31ns`
- Source: `src/components/sigilvein_runes/pomegranate_theme_runes/`
- Runtime: `public/assets/arcane-tools/sigilvein/runes/k0r3-v31ns/[slug].png`
- Filename convention: `pomegranate_[rune].png`

## Placeholder themes (assets pending)

- `black-clinic` — prefix `blackclinic_`
- `oracular-circuit` — prefix `oracular_`
- `daedalus-foundry` — prefix `daedalus_`
- `styx-rat` — prefix `styxrat_`
- `dead-index` — prefix `deadindex_`
- `underwatch` — prefix `underwatch_`

## Selection & fallback

1. User selects theme in `/arcane-tools/sigilvein/settings` (v4 settings key)
2. Only unlocked themes are selectable
3. Image fallback: selected theme → EVA theme → Unicode glyph
4. Revoked unlock: current access controls rendering; saved readings fall back to EVA with notice

## Code

- Registry: `src/lib/arcane-tools/sigilvein/themes.ts`
- Context: `SigilveinThemeProvider` / `useSigilveinTheme()`
- Layout: `src/app/arcane-tools/sigilvein/layout.tsx`
