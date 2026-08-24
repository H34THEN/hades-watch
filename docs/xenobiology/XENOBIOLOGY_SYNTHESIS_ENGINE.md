# Xenobiology Synthesis Engine

Canonical identifier: `xenobiology.generator.v1`

The Synthesis Engine is the reference procedural xenobiology brain for Hades Watch and the future Xenobiome Forge Android companion.

## Architecture separation

| System | Purpose |
|--------|---------|
| Generator | Produces candidate worlds and organisms |
| Generation recipe | Records how a candidate was produced |
| Recipe hash | Identifies an exact generation recipe |
| Field record | User-owned editable private research record |
| Specimen fingerprint | Sealed biological/environmental identity |
| Registry / discovery / publication / canonical name | Explicit downstream workflows |

Generating does **not** discover, publish, seal identity, or assign canonical names.

## Science modes

- `conservative` — Conservative Xenobiology
- `speculative` — Speculative Xenobiology (default)
- `wild` — Strange Worlds

## Determinism

- PRNG: `xoshiro128ss` (UInt32)
- Seed derivation: SHA-256 UTF-8 → four LE UInt32 state words
- Hierarchical substreams: `deriveSubstreamSeed(root, path)`
- Integer catalog weights; no `Math.random()` in deterministic paths

## Website routes

- Workbench: `/xenobiology/generate`
- Manifest: `GET /api/xenobiology/v1/generation/manifest`
- Generate: `POST /api/xenobiology/v1/generation/generate` (approved users)
- Validate recipe: `POST /api/xenobiology/v1/generation/validate`

## Implementation

TypeScript reference: `src/lib/xenobiology/generation/`

Catalogs: `integration/xenobiology/generation/catalogs/`

Test vectors: `integration/xenobiology/generation/test-vectors/`

See also:

- `XENOBIOLOGY_GENERATION_RECIPE.md`
- `XENOBIOLOGY_KOTLIN_PORT_GUIDE.md`
- `XENOBIOLOGY_GENERATOR_SCIENCE_NOTES.md`
