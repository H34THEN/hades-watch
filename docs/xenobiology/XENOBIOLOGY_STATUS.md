# Xenobiology Status

## Phase 7 — Companion Bridge v1 (local)

**Branch:** `feature/xenobiology-companion-bridge`  
**Migration:** `20260821160000_xenobiology_companion_authorization_and_sync`

### Delivered

- Authorization Code + PKCE (`S256`) for client `xenobiome-forge-android`
- Opaque bearer access tokens + rotating refresh tokens with reuse detection
- Device sessions + connected terminal management UI
- Revision-based sync (`xenobiology.sync.v1`) with pull/push, conflicts, idempotency
- Centralized record mutation service (web edits enter sync stream)
- Generation verify endpoint + companion manifest
- Tests: `npm run test:xenobiology:companion`

### Boundaries preserved

- No client secret; no password in companion
- No mobile publication/discovery/naming authority
- Reliquary never synchronized
- No image sync in Phase 7

---

## Phase 6 — EID0LON-assisted synthesis (local)

**Branch:** `feature/xenobiology-intelligence`  
**No new Prisma migration**

### Delivered

- `xenobiology.generation-intent.v1` schema (Zod + JSON Schema)
- Xenobiologist agent `underwatch.xenobiologist.v2` with agent-scoped tools
- Permissioned tool registry (generate, validate, get-own-record, get-public-entry, catalog options)
- EID0LON workflow: interpret → review parameters → generate → Specimen Signal artifact
- Synthesis Engine handoff via sessionStorage + **Consult EID0LON** link
- Explicit **Save to Field Record** (assistance provenance in existing JSON)
- Tests: `npm run test:xenobiology:intelligence`

### Boundaries preserved

- LLM does not fingerprint or auto-persist specimens
- No auto seal / discovery / publication / naming
- Synthesis Engine works without AI

---

## Phase 5 — Synthesis Engine v1 (local)

**Migration:** `20260821150000_xenobiology_generation_provenance`  
**Generator:** `xenobiology.generator.v1`  
**Capability:** `generationEngine = true`

### Delivered

- Deterministic xoshiro128** PRNG + SHA-256 seed derivation + hierarchical substreams
- Data-driven catalogs under `integration/xenobiology/generation/catalogs/`
- Planet, biome, flora, fauna, ecosystem, clade, biosphere generators
- Plausibility ledger, rationale records, visualization prompt packet (text only)
- Recipe v1 + recipe hash (extends Phase 2 `computeRecipeHash`)
- Generation result envelope v1 + identity candidates (identity v1 compatible)
- API: generation manifest, generate, validate recipe
- Workbench: `/xenobiology/generate` (Quick Forge, Field Lab, Seed Console)
- Save to private field record with generation provenance (no auto-seal/register/publish/name)
- PRNG + generator cross-platform test vectors
- Kotlin port guide + synthesis engine documentation

### Not in Phase 5

- VPS deployment (owner gate)
- Companion OAuth / PKCE
- Media uploads
- Field encounter verification

---

## Phase 4 — Complete (local)

**Migration:** `20260821140000_xenobiology_naming_and_dossier`  
**Local migration count:** 47

### Delivered

- Private field records, identity sealing, fingerprint protocol v1
- Atomic first-discovery registration + idempotency
- Explicit Compendium publication + withdrawal
- Public Compendium (landing, categories, specimen detail)
- Canonical naming proposals + moderation + name history + reports
- Xenobiology dossier on public profile world
- OpenAPI + JSON schemas for Phase 3–4 endpoints
- `naming = true` capability

### Phase 4.5 — Local validation (2026-08-21)

| Check | Result |
|-------|--------|
| Unit + integration tests (`RUN_XENO_INTEGRATION=1`) | **PASS** |
| Cross-user record authorization | **PASS** |
| Cross-user publication ownership | **PASS** |
| Withdrawal lifecycle | **PASS** |
| Identity lock | **PASS** |
| Naming eligibility | **PASS** |
| Naming proposal concurrency | **PASS** |
| Moderator authorization (service layer) | **PASS** |
| Report workflow | **PASS** |
| Dossier privacy | **PASS** |
| Concurrent registration | **PASS** |
| Fingerprint/name invariance | **PASS** |
| `npm run db:generate` | **PASS** |
| `npx prisma migrate status` | **PASS** (47, up to date) |
| `npm run lint` | **PASS** (pre-existing warnings only) |
| `npm run build` | **PASS** |

**Latest commits:** `1c732ca` (integration tests + moderator service guard), `e81aa7a`, `cba6ae1`  
**Branch:** `feature/xenobiology-compendium` (pushed)

---

## Production parity — NOT DEPLOYED (2026-08-21)

Live checks from this environment **without VPS SSH access**:

| Route | Status | Notes |
|-------|--------|-------|
| `GET /api/health` | **200 OK** | Database connected |
| `/compendium` | **404** | Xenobiology not on current production commit |
| `/compendium/*` categories | **404** | Same |
| `/xenobiology` | **404** | Same |
| `/api/xenobiology/v1/capabilities` | **404** | Same |

Production is still on a pre-Xenobiology deployment. **VPS deployment was not executed** from this session because no SSH configuration to the Hostinger VPS (port 3434) is available in the local environment.

### Owner deployment checklist (VPS)

Run on VPS at `/opt/hades-watch-next` after SSH (port 3434):

1. Record `PRE_DEPLOY_COMMIT=$(git rev-parse HEAD)`
2. Confirm clean working tree
3. **PostgreSQL backup** to `/root/backups/hades-watch/pre-xenobiology-phase4-*.dump`
4. `git fetch origin && git switch feature/xenobiology-compendium && git pull --ff-only`
5. Verify commit `1c732ca` (or later on branch)
6. `npm ci --include=dev`
7. `npm run db:generate`
8. `npx prisma migrate status` (record count before deploy)
9. `npm run db:deploy`
10. `npx prisma migrate status` (expect 47, no pending)
11. `npm run lint && npm run build`
12. `sudo systemctl restart hades-watch-next`
13. `curl -s https://hadeswatch.com/api/health`
14. Re-run public route QA (Compendium, capabilities, Forge gating)
15. Execute authenticated browser QA (sections 33–41 of Phase 4.5 spec)

### Authenticated / mobile QA

**MANUAL QA REQUIRED** — browser automation not available in agent session.

---

## Recommended Phase 5

**Compendium Media + Specimen Plates + Public Search**

Do not start until production parity gate passes.
