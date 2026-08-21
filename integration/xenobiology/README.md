# Xenobiology Integration Contracts

This directory holds machine-readable contracts between **Xenobiome Forge companion** and **Hades Watch**.

## Companion Implementation Package (Phase 5)

Future Android development should start with:

| Asset | Path |
|-------|------|
| Generation catalogs | `generation/catalogs/*.v1.json` |
| PRNG vectors | `generation/test-vectors/prng-v1.json` |
| Generator vectors | `generation/test-vectors/generator-v1.json` |
| Schemas | `generation/schemas/` |
| Fingerprint vectors | `test-vectors/fingerprint-v1.json` |
| OpenAPI | `openapi/xenobiology-v1.yaml` |
| Kotlin port guide | `docs/xenobiology/XENOBIOLOGY_KOTLIN_PORT_GUIDE.md` |
| TS reference engine | `src/lib/xenobiology/generation/` |

The companion must bundle catalogs and generate offline. Website endpoints are optional verification.

## Phase 1

- Documentation only
- Live endpoint: `GET /api/xenobiology/v1/capabilities` (implemented in app)

## Planned contents

| Path | Purpose |
|------|---------|
| `openapi/xenobiology-v1.yaml` | REST API specification (Phase 2+) |
| `schemas/fingerprint-payload.json` | Canonical identity payload schema |
| `schemas/record-sync.json` | Companion upload envelope |
| `test-vectors/fingerprints/` | SHA-256 expected outputs |
| `examples/capabilities-response.json` | Sample capabilities payload |

## Conventions

- API base: `/api/xenobiology/v1`
- Version header or path segment required for breaking changes
- Companion must not send Reliquary or credential material

## Related documentation

- `docs/xenobiology/XENOBIOLOGY_COMPANION_INTEGRATION.md`
- `docs/xenobiology/XENOBIOLOGY_FINGERPRINT_PROTOCOL.md`
- `docs/xenobiology/XENOBIOLOGY_ARCHITECTURE.md`
