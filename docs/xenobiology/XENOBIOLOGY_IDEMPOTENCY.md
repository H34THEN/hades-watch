# Xenobiology Idempotency (Phase 3)

Discovery registration supports idempotency for safe retries.

## Model

`XenobiologyIdempotencyKey` scoped by:

- `userId`
- `operation` (`xenobiology.discovery.register`)
- `key` (client-supplied, 8–128 chars)

## Behavior

1. Server computes `requestHash` from normalized registration intent (record id, fingerprint, publication fields).
2. Same user + key + hash → prior result replayed; no duplicate side effects.
3. Same user + key + different hash → `IDEMPOTENCY_KEY_REUSED`.
4. Different users may reuse the same literal key without sharing results.

## Storage

Results are stored as safe JSON metadata only. Private field notes and full identity payloads are not stored in idempotency rows.

## TTL

Keys expire after 24 hours.

## API

`POST /api/xenobiology/v1/discovery/register` accepts `idempotencyKey` in the body or `Idempotency-Key` header.
