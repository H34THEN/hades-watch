# Xenobiology Kotlin Port Guide

This document specifies enough detail for an independent Kotlin implementation of `xenobiology.generator.v1`.

## PRNG — xoshiro128**

Use unsigned 32-bit integers with wraparound (`UInt` in Kotlin).

```kotlin
fun rotl(x: UInt, k: Int): UInt = (x shl k) or (x ushr (32 - k))

fun nextUint32(state: UIntArray): UInt {
    val result = rotl(state[1] * 5u, 7) * 9u
    val t = state[1] shl 17
    state[2] = state[2] xor state[0]
    state[3] = state[3] xor state[1]
    state[1] = state[1] xor state[2]
    state[0] = state[0] xor state[3]
    state[2] = state[2] xor t
    state[3] = rotl(state[3], 45)
    return result
}
```

Reject all-zero state; substitute `[0x9E3779B9u, 0x243F6A88u, 0xB7E15162u, 0xEAEEFF0Au]`.

Test vectors: `integration/xenobiology/generation/test-vectors/prng-v1.json`

## Seed derivation

1. Normalize seed with Unicode NFC trim.
2. SHA-256 UTF-8 bytes.
3. Read first 16 bytes as four little-endian UInt32 words.

## Substream derivation

```
SHA-256( rootSeed + "\0" + "xenobiology.generator.v1" + "\0" + path )
```

Then apply seed derivation to the digest hex string (UTF-8 of hex) OR use digest bytes directly as state — **website uses UTF-8 of lowercase hex string** via `seedStringToState(derivedHex)`.

Paths include: `planet`, `biome:0`, `fauna:0:sensory`, with reroll suffix `:r{N}` when applicable.

## Weighted selection

Integer weights only. Sum weights, draw `nextUint32() % total`, iterate cumulative weights.

## Recipe serialization & hash

Recipe body matches `generation-recipe-v1.schema.json`. Hash via existing identity canonical JSON rules:

```json
{ "schema": "xenobiology.recipe.v1", "recipe": { ...canonicalized recipe body... } }
```

SHA-256 hex. `rerolls` counts are **strings** (`"0"`, `"1"`) — never JSON numbers.

## Generation order

1. Planet context
2. Biome (+ microhabitats)
3. Energy/chemistry constraints
4. Flora/fauna/ecosystem/clade depending on target
5. Plausibility ledger
6. Dossier + visualization packet
7. Identity candidate (compatible with `xenobiology.identity.v1`)

## Catalog loading

Bundle JSON from `integration/xenobiology/generation/catalogs/`. Sort options by stable `id` when iterating for tie-breaking consistency.

Verify checksums from generation manifest before use.

## Test vectors

- PRNG: `prng-v1.json`
- Generator: `generator-v1.json`
- Fingerprint (unchanged): `integration/xenobiology/test-vectors/fingerprint-v1.json`

Run website tests:

```bash
npm run test:xenobiology:generation
```

Kotlin must reproduce all committed expected hashes.

## Android offline requirement

Do not call website generation endpoints for normal operation. Bundle catalogs + engine locally. Website endpoint is reference/verification only.

## Companion Bridge v1 (Phase 7)

### Authorization (PKCE)

1. Generate random `code_verifier` (43–128 chars, base64url-safe).
2. `code_challenge = BASE64URL(SHA256(code_verifier))` with method `S256`.
3. Open system browser to `/xenobiology/companion/authorize` with `client_id`, `redirect_uri`, `code_challenge`, `code_challenge_method`, `state`, `device_instance_id`, `device_name`.
4. Receive one-time `code` on App Link callback.
5. `POST /api/xenobiology/v1/companion/token` with `grant_type=authorization_code`.

**No client secret.** Store refresh token in Android Keystore.

### Bearer API use

```
Authorization: Bearer {access_token}
```

Replace refresh token on every refresh response. Treat reuse as full logout + reauthorization.

### Sync

- Pull: `GET /api/xenobiology/v1/companion/sync?cursor=...`
- Push: `POST /api/xenobiology/v1/companion/sync/push`
- Cursor: opaque base64url (`xs1:{sequence}`)
- Offline create: stable `clientRecordId` (UUID) + per-attempt `clientMutationId` (UUID)
- Updates: include `baseRevision`; handle `SYNC_CONFLICT` without silent merge

See `docs/xenobiology/XENOBIOLOGY_COMPANION_AUTH.md` and `XENOBIOLOGY_COMPANION_SYNC.md`.

