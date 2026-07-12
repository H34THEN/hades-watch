# SIGILVEIN Rune Themes

SIGILVEIN supports multiple rune **image themes**. Themes change visuals only — rune meanings, spreads, and safety guardrails are unchanged.

## Active themes

| Slug | Display | Availability |
|------|---------|--------------|
| `eva-theme` | EVA Theme | Default — all users |
| `k0r3-v31ns` | K0R3_V31NS | Default — all users (2026-07-12) |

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

1. User selects theme in settings or on the cast screen (`SigilveinThemeSelect`)
2. EVA Theme and K0R3_V31NS are unlocked for all users by default
3. Future unlockable themes require reward unlock keys
4. Image fallback: selected theme → EVA theme → Unicode glyph
5. Saved readings store `themeSlug` at save time

## Code

- Registry: `src/lib/arcane-tools/sigilvein/themes.ts`
- Context: `SigilveinThemeProvider` / `useSigilveinTheme()`
- Layout: `src/app/arcane-tools/sigilvein/layout.tsx`
