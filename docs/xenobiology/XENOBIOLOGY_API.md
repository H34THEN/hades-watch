# Xenobiology API

## Implemented (Phase 2)

### `GET /api/xenobiology/v1/capabilities`

Public read-only metadata:

- API version
- Supported identity schemas (`xenobiology.identity.v1`)
- Fingerprint algorithm (`SHA-256`)
- Display code format (`XB1-XXXX-XXXX-XXXX-XXXX`)
- Feature availability and flags
- Entity types

OpenAPI: `integration/xenobiology/openapi/xenobiology-v1.yaml`

## Server actions (Forge)

Approved-user only:

- `createXenobiologyRecordAction` / form wrapper
- `updateXenobiologyRecordAction`
- `archiveXenobiologyRecordAction`
- `deleteXenobiologyRecordAction`

Routes revalidated: `/xenobiology`, `/xenobiology/new`, `/xenobiology/my-records`, `/xenobiology/record/[id]`

## Not implemented (Phase 3+)

- Discovery registration POST
- Naming proposals
- Media upload
- Companion OAuth / PKCE
- Field Encounter verification tokens

## Future registration outcomes (documented)

- `REGISTERED_BY_CALLER`
- `ALREADY_REGISTERED_BY_CALLER`
- `ALREADY_REGISTERED_BY_OTHER`
- `PENDING_MODERATION`
- `REJECTED_PAYLOAD`
- `UNSUPPORTED_IDENTITY_SCHEMA`

## Idempotency (Phase 3)

Future claim endpoint requires idempotency keys. Hades Watch has no global idempotency store yet — Phase 3 will define request-key scope and duplicate retry behavior.
