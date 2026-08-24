# Xenobiology Generation Intent v1

Schema ID: `xenobiology.generation-intent.v1`

A Generation Intent is a **request to the deterministic Synthesis Engine**. It is not specimen identity.

## Allowed fields

- `target`, `scienceMode`
- Catalog-backed `constraints` (gravity, atmosphere, biome, locomotion, trophic role, sensory preferences/exclusions, etc.)
- `locks`, `rerollDomain`, `seed`, mutation lineage fields
- `intentNotes` (non-authoritative)

## Forbidden fields

Identity, fingerprint, registry, owner, publication, and sealing fields are rejected at parse time.

## Contract files

- TypeScript/Zod: `src/lib/xenobiology/intelligence/generation-intent.ts`
- JSON Schema: `integration/xenobiology/schemas/generation-intent-v1.schema.json`

## Pipeline

```text
Natural language → LLM structured intent → validation → recipe → Synthesis Engine → identityCandidate
```

The LLM never submits `identityPayload` for sealing.
