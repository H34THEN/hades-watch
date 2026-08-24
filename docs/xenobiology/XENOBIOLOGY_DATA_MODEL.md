# Xenobiology Data Model

Migration: `20260821100000_xenobiology_discovery_foundation`

## Architectural separation

| Concept | Model | Uniqueness |
|---------|-------|------------|
| User field record | `XenobiologyRecord` | **Not** globally unique on fingerprint |
| Canonical identity | `XenobiologyRegistryEntry` | **`@@unique([identitySchemaVersion, fullFingerprint])`** |
| First-discovery claim | `XenobiologyDiscoveryClaim` | **`registryEntryId @unique`** |

Multiple users may store private records with the same fingerprint. Global first-discovery attribution resolves against `XenobiologyRegistryEntry`, not field records.

## XenobiologyRecord

User-owned working record.

- `ownerId`, `entityType`, `title`, `fieldNotes`
- `visibility` — Phase 2 forced to `PRIVATE`
- `discoverySource` — Phase 2 allows `WORKSHOP` only via UI
- `recordState` — `DRAFT`, `ACTIVE`, `ARCHIVED`
- Fingerprint columns nullable until identity is sealed
- `deletedAt` soft delete (K0R34D3R pattern)
- Optional `registryEntryId` for future published link

Indexes on `ownerId`, `fullFingerprint` (non-unique), `visibility`.

## XenobiologyRegistryEntry

Server canonical Compendium identity.

- Stores canonical identity payload and serialized form
- Global uniqueness on schema version + full SHA-256 fingerprint
- Display code stored for presentation; **not** a uniqueness key

## XenobiologyDiscoveryClaim

Foundation for Phase 3 transactional registration.

- One claim per registry entry (`registryEntryId @unique`)
- `discovererId` with `onDelete: Restrict` — account deletion policy **OPEN**

## User relations

- `xenobiologyRecords` — `onDelete: Cascade`
- `xenobiologyDiscoveryClaims` — `onDelete: Restrict`

## Phase 2 limits

| Field | Limit |
|-------|-------|
| Title | 1–160 characters |
| Field notes | 50,000 characters |
| Identity payload | 256 KB serialized |

## Private account records (APPROVED)

Hades Watch may store non-secret Xenobiology field records server-side. They are owner-scoped, private by default, **not** end-to-end encrypted, and never automatically public. This excludes Stygian Reliquary data.
