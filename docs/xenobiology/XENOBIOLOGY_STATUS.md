# Xenobiology Phase 3 — Complete

**Migration:** `20260821120000_xenobiology_publication_and_registration` (46 migrations total)

## Delivered

- Structured identity editor + **Seal Identity** (server-side SHA-256 recompute)
- `registerDiscovery()` atomic first-discovery registration with unique-conflict safety
- `XenobiologyPublication` public boundary + explicit publish review at `/xenobiology/record/[recordId]/publish`
- Idempotency keys for registration (`XenobiologyIdempotencyKey`)
- Public Compendium queries + live landing/category pages
- Public detail route: `/compendium/specimen/[fullFingerprint]`
- API: discovery register/resolve, public compendium listing
- Capabilities: `discoveryClaims`, `publicPublication` online

## Still disabled

Naming, media, companion auth, Field Encounters, rewards/leaderboards

## Recommended Phase 4

**Canonical Naming + Moderation + Xenobiology Dossier Integration**
