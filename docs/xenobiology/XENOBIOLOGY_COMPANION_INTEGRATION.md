# Xenobiology Companion Integration

## Overview

The **Xenobiome Forge companion** is an offline-first field terminal. Local projects remain local until the user explicitly connects or publishes.

Phase 7 delivers the **Companion Bridge v1** on Hades Watch: PKCE authorization, opaque bearer tokens, device sessions, and revision-based private record sync.

## API namespace

```
/api/xenobiology/v1/
```

## Live companion endpoints

| Endpoint | Auth | Purpose |
|----------|------|---------|
| `GET /companion/manifest` | Public | Version/capability negotiation |
| `POST /companion/token` | Public (PKCE) | Code exchange + refresh |
| `POST /companion/revoke` | Bearer | Disconnect device |
| `GET /companion/sync` | Bearer + read scope | Pull changes |
| `POST /companion/sync/push` | Bearer + write scope | Push mutations |
| `POST /companion/generation/verify` | Bearer + verify scope | Recipe parity |

Browser routes:

- `/xenobiology/companion/authorize` — consent
- `/xenobiology/companion/callback` — App Link fallback
- `/xenobiology/companion` — connected devices

## Authorization

**Authorization Code + PKCE** via system browser / Custom Tab.

The native Xenobiome Forge client has **no client secret**.

See `XENOBIOLOGY_COMPANION_AUTH.md`.

## Sync

Protocol: `xenobiology.sync.v1`

Revision-based pull/push with conflict detection. See `XENOBIOLOGY_COMPANION_SYNC.md`.

## Scopes (v1)

- `xenobiology:records:read`
- `xenobiology:records:write`
- `xenobiology:generation:verify`

Not authorized: publication, discovery registration, canonical naming, moderation, Reliquary sync.

## Reliquary boundary

Companion Reliquary credentials and vault bundles are **never** uploaded. See `XENOBIOLOGY_COMPANION_SECURITY.md`.

## Integration directory

```
integration/xenobiology/
├── README.md
├── openapi/xenobiology-v1.yaml
├── schemas/
└── generation/
```

## Android repository

Implementation belongs in `/home/heathen/Projects/xenobiome-forge-android` (separate repo).

Server contracts in this repository are sufficient for Android implementation without reading TypeScript source.
