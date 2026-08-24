# Xenobiology Companion Authorization

Phase 7 establishes a first-party **Authorization Code + PKCE** flow for the Xenobiome Forge Android companion.

This is **not** a general third-party OAuth 2 authorization server.

## Client identity

| Field | Value |
|-------|-------|
| Client ID | `xenobiome-forge-android` |
| Client secret | **None** — the native client has no client secret |
| PKCE | Required (`S256` only; `plain` rejected) |

## Redirect URI

Exact allowlist only:

- `https://hadeswatch.com/xenobiology/companion/callback`
- `{NEXT_PUBLIC_APP_URL}/xenobiology/companion/callback` (local dev)

Invalid redirect URIs render a local error page. The server never redirects invalid requests to attacker-controlled URLs.

## Authorization request (system browser)

Open:

```
GET /xenobiology/companion/authorize
```

Query parameters:

| Parameter | Required | Notes |
|-----------|----------|-------|
| `client_id` | yes | Must be `xenobiome-forge-android` |
| `redirect_uri` | yes | Exact allowlist match |
| `code_challenge` | yes | Base64url SHA-256 of verifier |
| `code_challenge_method` | yes | Must be `S256` |
| `state` | yes | CSRF/state binding |
| `scope` | no | Space-separated; defaults to all v1 scopes |
| `device_instance_id` | yes | Random UUID from app (not hardware ID) |
| `device_name` | yes | User-facing label, sanitized server-side |
| `platform` | no | e.g. `android` |

User must be logged into Hades Watch with an approved account. The consent screen requires explicit approval.

## Authorization code

- One-time use
- ~5 minute TTL (`AUTH_CODE_TTL_MS`)
- Stored server-side as SHA-256 hash only
- Binds user, client, redirect URI, PKCE challenge, scopes, device metadata

Callback redirect:

```
{redirect_uri}?code={authorization_code}&state={state}
```

Browser fallback page: `/xenobiology/companion/callback`

## Token exchange

```
POST /api/xenobiology/v1/companion/token
Content-Type: application/json
```

### `authorization_code` grant

```json
{
  "grant_type": "authorization_code",
  "client_id": "xenobiome-forge-android",
  "code": "...",
  "redirect_uri": "...",
  "code_verifier": "..."
}
```

### `refresh_token` grant

```json
{
  "grant_type": "refresh_token",
  "refresh_token": "..."
}
```

## Tokens

| Token | Format | Lifetime | Storage |
|-------|--------|----------|---------|
| Access | Opaque bearer | 15 minutes | SHA-256 hash server-side |
| Refresh | Opaque random | 30 days | SHA-256 hash server-side |

Refresh tokens rotate on every successful refresh. Presenting a consumed refresh token revokes the entire session family (`COMPANION_REFRESH_REUSE_DETECTED`).

## API use

```
Authorization: Bearer {access_token}
```

Never pass tokens in query strings or browser cookies for companion APIs.

## Revocation

```
POST /api/xenobiology/v1/companion/revoke
Authorization: Bearer {access_token}
```

Users may also revoke devices at `/xenobiology/companion`.

## Scopes (v1)

- `xenobiology:records:read` — pull sync
- `xenobiology:records:write` — push sync
- `xenobiology:generation:verify` — generator parity check

No publication, discovery, naming, moderation, or Reliquary scopes exist in v1.

## Android App Links

Future Android release must claim:

`https://hadeswatch.com/xenobiology/companion/callback`

`assetlinks.json` certificate fingerprints: **PENDING ANDROID SIGNING IDENTITY**

## Error codes

See `src/lib/xenobiology/companion/errors.ts` for stable `COMPANION_*` concepts.
