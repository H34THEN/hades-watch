# Xenobiology Status

**Last updated:** Phase 1 foundation (2026)

## Phase 1 — Foundation ✅

| Item | Status |
|------|--------|
| Arcane registry entry (XENOBIOME FORGE) | Done |
| MMO navigation (Compendium) | Done |
| `/xenobiology` Forge dashboard | Done |
| `/compendium` landing | Done |
| Category scaffolds (6 categories) | Done |
| Shared domain layer | Done |
| Capabilities API | Done |
| Privacy + Reliquary UI | Done |
| Documentation | Done |
| Prisma migration | **Not started (by design)** |

## Capability matrix (website)

| Capability | Phase 1 |
|------------|---------|
| Field Terminal UI | ✅ Available |
| Public Compendium foundation | ✅ Available |
| Private records | ❌ Disabled |
| Discovery claims | ❌ Disabled |
| Naming | ❌ Disabled |
| Media uploads | ❌ Disabled |
| Companion authorization | ❌ Planned |
| Field Encounter verification | ❌ Planned |

## Routes

- Canonical Forge: `/xenobiology`
- Arcane alias: `/arcane-tools/xenobiome-forge` → redirect
- Compendium: `/compendium`
- Categories: `/compendium/fauna`, `/flora`, `/biomes`, `/planets`, `/ecosystems`, `/clades`
- API: `GET /api/xenobiology/v1/capabilities`

## Validation

Run before deploy:

```bash
npm run lint
npm run build
```

## Recommended Phase 2

**Fingerprint Protocol + Shared Contracts + Prisma Discovery Foundation**

1. Canonical fingerprint payload + test vectors
2. Prisma models (records, claims — draft schema)
3. Migration with empty tables
4. OpenAPI skeleton in `integration/xenobiology/openapi/`

## Known navigation notes

- Dice Against the Fates (`/mmo/dice`) is in `MmoNav` but was absent from main MMO dropdown in config; not changed in Phase 1 (medium-priority TODO).
- Compendium is public-readable; MMO dropdown entry uses `open` access (visible to authenticated users in MMO group). Logged-out users reach `/compendium` via direct URL or public links.

## Production deploy

Not deployed in Phase 1. Feature branch: `feature/xenobiology-compendium`.
