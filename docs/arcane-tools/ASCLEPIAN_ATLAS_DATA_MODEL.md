# Asclepian Atlas — Data Model

## Prisma models

- `AsclepianAtlasEntry` — private entries with JSON markers, tags, ratings
- `AsclepianAtlasSettings` — per-user `settingsJson`
- `AsclepianAtlasExport` — export audit log

Soft delete via `deletedAt` on entries.

## Marker payload (`markersJson`)

Array of `AsclepianMarker` — see `src/lib/arcane-tools/asclepian-atlas/types.ts`.

Max 50 markers per entry (MVP).

## Privacy

- User-scoped queries only (`userId` + `deletedAt: null`)
- No profile/public feed integration
- No logging of marker note text in server console
