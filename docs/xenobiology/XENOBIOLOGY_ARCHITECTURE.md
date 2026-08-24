# Xenobiology Architecture

## Domain layout

```text
src/lib/xenobiology/
├── types.ts          # Entity types, visibility, discovery source, capability status
├── constants.ts      # Routes, copy constants, API namespace
├── catalog.ts        # Category definitions (single source of truth)
└── capabilities.ts   # Website capability flags + terminal status helpers

src/components/xenobiology/
├── XenobiologyShell.tsx
├── XenobiologyStatusBadge.tsx
├── XenobiomeForgeDashboard.tsx
├── CompendiumLanding.tsx
├── CompendiumCategoryPage.tsx
├── XenobiologyPrivacyPanel.tsx
├── ReliquaryBoundaryNotice.tsx
└── xenobiology.module.css
```

## Routes

| Route | Auth | Notes |
|-------|------|-------|
| `/xenobiology` | `requireApprovedAuth()` | Canonical Forge workspace |
| `/xenobiology/new` | Approved | Record editor scaffold — no persistence |
| `/arcane-tools/xenobiome-forge` | — | Redirect to `/xenobiology` |
| `/compendium` | Public | Compendium landing |
| `/compendium/{fauna,flora,biomes,planets,ecosystems,clades}` | Public | Category zero-state scaffolds |
| `/api/xenobiology/v1/capabilities` | Public | Read-only capability metadata |

## Navigation

- **Arcane:** `src/lib/arcane-tools/registry.ts` — tool id `xenobiome-forge`, href `/xenobiology`
- **MMO dropdown:** `src/lib/navigation/config.ts` — Compendium link, access `open`
- **MMO hub:** `src/lib/mmo/hub-modules.ts` — Archive section module
- **Active section detection:** `/xenobiology` → arcane; `/compendium` → mmo

## Feature flags

No external feature-flag service. Internal configuration in `capabilities.ts`:

- `XENOBIology_CAPABILITIES` — boolean capability map consumed by UI
- `XENOBIology_FEATURE_FLAGS` — parallel flag object for API/companion contract

Both are server-safe constants (not environment-variable sprawl).

## Identity model (Phase 2+)

Four distinct identities — documented, not implemented:

| Kind | Scope | Purpose |
|------|-------|---------|
| `local_record_id` | Companion only | Random UUID for local projects |
| `specimen_fingerprint` | Public | SHA-256 over canonical identity payload |
| `generation_recipe_hash` | Public | Hash of procedural generation recipe |
| `server_compendium_id` | Server | Database primary key after publish |

User-facing names are **never** identity keys.

## Discovery sources

- `workshop` — Xenobiome Forge generation / field journals
- `field_encounter` — Hades Watch gameplay encounters (verification planned)

## Visibility states

| State | Searchable | Sitemap | Website access |
|-------|------------|---------|----------------|
| LOCAL | No | No | None (companion only) |
| PRIVATE | No | No | Owner-only (future) |
| UNLISTED | No | No | Direct-link policy TBD |
| PUBLIC | Yes (future) | Yes (future) | Compendium record |

Default for future server records: **private**. Public requires explicit publish.

## SEO rules (future)

- PRIVATE / UNLISTED: no sitemap, no public metadata, no indexing
- PUBLIC: eligible for metadata and indexing
- Phase 1 Forge pages use `robots: { index: false }`

## Database

**Phase 1: no migration.** Record storage deferred until fingerprint protocol and Prisma schema are finalized.

## Companion API namespace

`/api/xenobiology/v1/*` — versioned integration surface. Phase 1 implements capabilities GET only.

## Auth contract (documented, not implemented)

Authorization Code + PKCE via system browser / Android Custom Tab. Scopes: `xenobiology:read`, `xenobiology:upload`, `xenobiology:claim`, `xenobiology:media`, `profile:read`. Companion never collects Hades Watch passwords.

See `docs/xenobiology/XENOBIOLOGY_COMPANION_INTEGRATION.md`.
