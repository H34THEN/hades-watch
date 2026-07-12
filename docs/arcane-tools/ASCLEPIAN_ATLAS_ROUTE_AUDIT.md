# Asclepian Atlas — Route audit

**Audit date:** 2026-07-12  
**Canonical slug:** `asclepian-atlas`

## App Router files

| Route | File | Status |
|-------|------|--------|
| `/arcane-tools/asclepian-atlas` | `src/app/arcane-tools/asclepian-atlas/page.tsx` | Present |
| `/arcane-tools/asclepian-atlas/new` | `src/app/arcane-tools/asclepian-atlas/new/page.tsx` | Present |
| `/arcane-tools/asclepian-atlas/history` | `src/app/arcane-tools/asclepian-atlas/history/page.tsx` | Present |
| `/arcane-tools/asclepian-atlas/patterns` | `src/app/arcane-tools/asclepian-atlas/patterns/page.tsx` | Present |
| `/arcane-tools/asclepian-atlas/settings` | `src/app/arcane-tools/asclepian-atlas/settings/page.tsx` | Present |
| `/arcane-tools/asclepian-atlas/entry/[entryId]` | `src/app/arcane-tools/asclepian-atlas/entry/[entryId]/page.tsx` | Present |

## Build output (local)

All routes listed above appear in `next build` route manifest as dynamic server routes (`ƒ`).

## Navigation wiring

| Surface | Source | Includes Asclepian Atlas |
|---------|--------|--------------------------|
| Arcane Tools hub cards | `getArcaneToolsForHub()` | Yes |
| Top nav ARCANE dropdown | `getArcaneToolsForNav()` via `src/lib/navigation/config.ts` | Yes |
| Homepage quick links | `getArcaneToolsForHomepage()` | Yes |
| Homepage module | `AsclepianAtlasHomeModule` | Yes (separate module) |

## Registry entry

```typescript
{
  id: "asclepian-atlas",
  title: "ASCLEPIAN ATLAS",
  href: "/arcane-tools/asclepian-atlas",
  badge: "Private · Body Map · Not Diagnosis",
  status: "active",
  showInNav: true,
  showOnHub: true,
}
```

File: `src/lib/arcane-tools/registry.ts`

## Related Arcane Tool routes (dropdown peers)

| Tool | Route |
|------|-------|
| Arcane Tools Home | `/arcane-tools` |
| CIRCE | `/arcane-tools/circe` |
| SIGILVEIN | `/arcane-tools/sigilvein` |
| 0RVCL3 | `/arcane-tools/0rvcl3` |
| AUXILIARY PANZER | `/arcane-tools/auxiliary-panzer` |
| GL1TCH LEXICON | `/arcane-tools/gl1tch-lexicon` |
| ASCLEPIAN ATLAS | `/arcane-tools/asclepian-atlas` |

## Aliases

No public aliases added. Legacy paths like `/arcane-tools/body-atlas` are not registered.

## Production 404 root cause (prior deploy)

1. Asclepian Atlas commit (`58357d8`) was local-only — not pushed before VPS deploy.
2. Migration `20260711140000_asclepian_atlas` blocked by failed `20260629220000` migration.
3. Nav dropdown hardcoded only CIRCE — fixed via shared registry.

## Fix commit

Navigation/registry wiring + deployment docs in commit after `58357d8`.
