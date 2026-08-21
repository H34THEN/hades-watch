# Xenobiology Companion Sync

Protocol: **`xenobiology.sync.v1`**

Revision-based private record synchronization between Xenobiome Forge and Hades Watch.

## Principles

- Server `syncRevision` is authoritative (not `updatedAt`, not client clocks)
- No silent last-write-wins
- Offline idempotent mutations via `clientMutationId`
- Offline record creation via `clientRecordId`
- Tombstones for delete/archive
- Website mutations enter the same sync change stream as companion mutations

## Cursor

Opaque cursor format: base64url(`xs1:{sequence}`)

Pull with `cursor` omitted or invalid begins paginated replay from the start of the user's change log.

## Pull

```
GET /api/xenobiology/v1/companion/sync?cursor={cursor}&limit={limit}
Authorization: Bearer {access_token}
Scope: xenobiology:records:read
```

Max batch: 100

Response includes:

- `syncProtocolVersion`
- `changes[]` with snapshots or tombstones
- `nextCursor`, `hasMore`, `serverTime`
- generation capability metadata

## Push

```
POST /api/xenobiology/v1/companion/sync/push
Authorization: Bearer {access_token}
Scope: xenobiology:records:write
```

Max batch: 25 mutations

### Mutation types

- `CREATE_RECORD` — requires `clientRecordId`, `clientMutationId`, record payload
- `UPDATE_RECORD` — requires `serverRecordId`, `baseRevision`, allowed fields
- `ARCHIVE_RECORD` / `RESTORE_RECORD` / `DELETE_RECORD` — lifecycle + `baseRevision`

### Idempotency

Unique key: `{sessionId, clientMutationId}`

Same mutation ID + same request → prior result returned.

Same mutation ID + different request → `SYNC_MUTATION_REUSED`.

### Conflicts

When `baseRevision !== current syncRevision`:

```json
{
  "error": "SYNC_CONFLICT",
  "details": {
    "serverRevision": 8,
    "clientBaseRevision": 6,
    "serverRecord": { "...": "..." }
  }
}
```

## Identity

If identity payload is supplied, the server recomputes fingerprints and rejects mismatch (`SYNC_FINGERPRINT_MISMATCH`).

Registered Compendium identities remain locked (`SYNC_RECORD_LOCKED`).

## Generator fields

Recipe, recipe hash, generator version, and provenance sync when present. Recipe hashes are recomputed server-side.

## Excluded from sync

- Stygian Reliquary contents
- Specimen images/media (deferred)
- EID0LON chat transcripts
- Publication/discovery/naming side effects

## Stable sync errors

`SYNC_CONFLICT`, `SYNC_CURSOR_INVALID`, `SYNC_MUTATION_REUSED`, `SYNC_CLIENT_RECORD_ID_CONFLICT`, `SYNC_RECORD_NOT_FOUND`, `SYNC_RECORD_LOCKED`, `SYNC_INVALID_RECIPE`, `SYNC_FINGERPRINT_MISMATCH`, `SYNC_PROHIBITED_FIELD`, `SYNC_PAYLOAD_TOO_LARGE`
