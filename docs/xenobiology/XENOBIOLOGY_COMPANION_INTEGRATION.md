# Xenobiology Companion Integration

## Overview

The **Xenobiome Forge companion** is an offline-first field terminal. Local projects remain local until the user explicitly connects or publishes.

Phase 1 establishes contracts and read-only capability discovery — not write paths or authentication.

## API namespace

```
/api/xenobiology/v1/
```

## Phase 1 endpoint

### `GET /api/xenobiology/v1/capabilities`

Public metadata only:

- API version
- Identity schema versions supported (empty in Phase 1)
- Feature availability booleans
- Feature flags
- Supported entity types
- Claim and media availability
- Maintenance state

No authentication. No write operations. No tokens.

## Future write endpoints (not implemented)

Planned categories:

- Record upload / sync
- Discovery claim submission
- Naming proposals
- Media attachment references

All will require authenticated companion sessions.

## Mobile authorization (planned)

**Authorization Code with PKCE**

| Requirement | Detail |
|-------------|--------|
| Browser | System browser or Android Custom Tab |
| State | Validated on callback |
| PKCE | Verifier required |
| Tokens | Short-lived access + rotating refresh |
| Scopes | Explicit, revocable |
| Passwords | Never collected in companion WebViews |

### Potential scopes

- `xenobiology:read`
- `xenobiology:upload`
- `xenobiology:claim`
- `xenobiology:media`
- `profile:read`

### Session management

- Mobile sessions revocable from Hades Watch account settings (future)
- Embedded-login WebViews are forbidden

## Reliquary boundary

Companion Reliquary credentials and vault bundles are **never** uploaded. See `XENOBIOLOGY_PRIVACY.md`.

## Integration directory

Machine-readable contracts will live in:

```
integration/xenobiology/
├── README.md
├── openapi/          # OpenAPI specs when finalized
├── schemas/            # JSON Schema for fingerprints, records
├── test-vectors/       # Fingerprint and canonicalization tests
└── examples/           # Sample payloads
```

OpenAPI skeleton deferred until Phase 2 fingerprint protocol stabilizes.

## Versioning

Companion clients should call `/capabilities` on startup to detect server feature availability before attempting sync or claims.
