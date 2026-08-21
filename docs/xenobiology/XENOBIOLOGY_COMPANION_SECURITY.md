# Xenobiology Companion Security

## Threat model summary

| Threat | Mitigation |
|--------|------------|
| Stolen refresh token | Rotation + reuse detection revokes session family |
| Refresh replay | Consumed token triggers `COMPANION_REFRESH_REUSE_DETECTED` |
| Auth code interception | PKCE S256; short-lived one-time codes; hash storage |
| Redirect manipulation | Exact redirect URI allowlist; local error on invalid URI |
| Malicious app using client ID | PKCE required; no client secret; user consent in browser |
| Revoked account | Every request checks approval/disabled/banned state |
| Lost phone | User revokes device at `/xenobiology/companion` |
| Duplicate offline mutations | `clientMutationId` receipts |
| Cross-user record access | Owner derived from token; privacy-safe not-found |
| Sync overwrite | Revision conflicts instead of last-write-wins |
| Reliquary leakage | Structured secret-key guard rejects prohibited fields |
| Token logging | Raw tokens/codes never stored or logged |

## Boundaries

- Companion bearer tokens are separate from NextAuth browser sessions
- Companion endpoints do not accept ambient website cookies
- Authorization consent uses normal website session + CSRF protections
- CORS is not used as the primary security control for native clients

## Not claimed

- End-to-end encryption of synced field notes
- Protection against a fully compromised Android device with root access to Keystore
- Third-party OAuth server compliance

## Android token storage (future)

Store access/refresh tokens in Android Keystore-backed secure storage.

Never include Hades Watch companion tokens in:

- `.stygianvault` exports
- recipe/project backups
- share intents
- logs

## Reliquary

**The Stygian Reliquary is not synchronized with Hades Watch.**

Structured keys such as `reliquary`, `privateKey`, `password`, and credential blobs are rejected in sync payloads.
