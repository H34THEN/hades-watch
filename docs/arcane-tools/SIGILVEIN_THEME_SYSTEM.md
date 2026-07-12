# SIGILVEIN Theme System

## Default unlocked themes (all users)

| Slug | Label | Asset path | Preview rune |
|------|-------|------------|--------------|
| `eva-theme` | EVA Theme | `/assets/arcane-tools/sigilvein/runes/eva-theme/` | fehu |
| `k0r3-v31ns` | K0R3_V31NS | `/assets/arcane-tools/sigilvein/runes/k0r3-v31ns/` | ansuz |

Both themes set `unlockedByDefault: true` in the registry. No `UserUnlock` row is required.

## Future locked themes

Placeholder themes (`black-clinic`, `oracular-circuit`, etc.) remain locked until assets and unlock rules ship. Use `availability: "unlockable"` + `unlockCode` when ready.

## Selection UI

- **Settings:** `SigilveinThemeSelect` dropdown + preview (`/arcane-tools/sigilvein/settings`)
- **Cast screen:** compact `SigilveinThemeSelect` on question, shuffle, and scatter-cast control rows

Changing theme updates rune images immediately via `SigilveinThemeProvider.setRuneTheme()`.

## Clean View theme

Clean View uses the same `themeSlug` resolution as normal results. See [SIGILVEIN_CLEAN_VIEW.md](./SIGILVEIN_CLEAN_VIEW.md).

## Asset resolution

```typescript
getSigilveinRuneAssetPath(themeSlug, runeSlug): string
// in themes.ts

getSigilveinRuneImagePath(slug, size, themeSlug): string | null
// in assets.ts — falls back to EVA only when theme asset missing
```

Each theme preview must load from its own `publicDir`. Do not show EVA assets under K0R3 label unless fallback is intentional.

## Saved readings

- New casts store `themeSlug` on the reading payload at save time (live theme at save)
- Saved reading detail uses stored `themeSlug`, falling back to current settings for legacy rows

## Code

- `src/lib/arcane-tools/sigilvein/themes.ts`
- `src/components/arcane-tools/sigilvein/SigilveinThemeProvider.tsx`
- `src/components/arcane-tools/sigilvein/SigilveinThemeSelect.tsx`
- `src/components/arcane-tools/sigilvein/SigilveinRuneIcon.tsx`
