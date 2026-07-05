# CIRCE Privacy

CIRCE is **not** a public mood board, diagnosis tool, therapy replacement, crisis service, social feed, or streak/shame tracker.

## Defaults

1. Entries are **private** (`privateLocked: true`).
2. No automatic Profile World or Field Log publishing.
3. No training consent implied.
4. Delete works (soft `deletedAt`).
5. Export requires explicit user action.

## Required copy (shown in UI)

- CIRCE entries are private by default.
- CIRCE does not diagnose or provide medical care.
- Only you decide what your colors and patterns mean.
- You can delete entries at any time.
- Crisis disclaimer on settings/privacy surfaces.

## Server security

Every query and mutation scopes by authenticated `userId`. User A cannot read User B entries.

## Language guardrails

Avoid diagnosis, universal color meanings, shame/streak language, forced positivity, and medical certainty.
