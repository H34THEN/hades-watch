# Xenobiology Generation Package

Reference data and contracts for `xenobiology.generator.v1`.

## Contents

- `catalogs/` — versioned JSON rule catalogs with stable machine IDs
- `schemas/` — JSON Schema contracts for recipes, results, manifests
- `test-vectors/` — cross-platform PRNG and generator fixtures
- `examples/` — sample recipes (optional)

## Companion Implementation Package

Future Android (`xenobiome-forge-android`) should bundle:

1. All `catalogs/*.v1.json` files (verify SHA-256 via generation manifest)
2. `test-vectors/prng-v1.json` and `test-vectors/generator-v1.json`
3. Schemas in `schemas/`
4. Website TypeScript reference: `src/lib/xenobiology/generation/`
5. Kotlin port guide: `docs/xenobiology/XENOBIOLOGY_KOTLIN_PORT_GUIDE.md`

The website `/api/xenobiology/v1/generation/*` endpoints are optional verification targets. Normal companion operation is fully offline local generation.

## Versioning Policy

- Catalog `v1` behavior is frozen once test vectors exist.
- Determinism-breaking rule changes require catalog or generator version increment.
- Recipes record `generatorVersion`; engines must not silently reinterpret older recipes.
