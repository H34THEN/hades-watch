# Asclepian Atlas — Implementation

Standalone Arcane Tool for private full-body check-ins and sensation mapping. **Not diagnosis. Not medical advice.**

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/asclepian-atlas` | Landing dashboard |
| `/arcane-tools/asclepian-atlas/new` | New check-in flow |
| `/arcane-tools/asclepian-atlas/history` | Private entry history |
| `/arcane-tools/asclepian-atlas/entry/[entryId]` | Entry detail |
| `/arcane-tools/asclepian-atlas/patterns` | Cautious pattern review |
| `/arcane-tools/asclepian-atlas/settings` | User preferences |

## Code layout

- `src/lib/arcane-tools/asclepian-atlas/` — types, seed data, schema, patterns, export, queries
- `src/lib/actions/asclepian-atlas.ts` — server actions
- `src/components/arcane-tools/asclepian-atlas/` — UI
- `src/app/arcane-tools/asclepian-atlas/` — routes

## Body map

MVP uses inline SVG placeholders in `AsclepianBodyOutline.tsx`. Markers store `xPercent`/`yPercent` plus `bodyRegion` for accessibility.

Future asset paths: `public/assets/arcane-tools/asclepian-atlas/body/*.svg`

## Draft persistence

In-progress entries persist to `localStorage` key `asclepian-atlas-draft-v1` until saved.

## CIRCE relationship

Standalone from CIRCE. Opt-in `circeEchoEnabled` setting gates the Echo to CIRCE Draft scaffold — no automatic sync.

See [ASCLEPIAN_ATLAS_CIRCE_SCAFFOLD.md](./ASCLEPIAN_ATLAS_CIRCE_SCAFFOLD.md).

## Navigation / registry

Registered in `src/lib/arcane-tools/registry.ts` (`id: asclepian-atlas`). Wired to:

- `/arcane-tools` hub card
- ARCANE nav dropdown
- Homepage quick links

See [ASCLEPIAN_ATLAS_ROUTE_AUDIT.md](./ASCLEPIAN_ATLAS_ROUTE_AUDIT.md) and [ASCLEPIAN_ATLAS_DEPLOYMENT_CHECK.md](./ASCLEPIAN_ATLAS_DEPLOYMENT_CHECK.md).
