# Xenobiology Fingerprint Protocol

## Status

**Phase 2:** Protocol v1 **frozen and implemented**.

Reference implementation: `src/lib/xenobiology/fingerprint/`

Cross-platform fixtures: `integration/xenobiology/test-vectors/fingerprint-v1.json`

## Schema identifier

`xenobiology.identity.v1`

## Identity envelope

```json
{
  "schema": "xenobiology.identity.v1",
  "entityType": "fauna",
  "identity": {
    "speciesKey": "xen_fauna_001",
    "bodyPlan": "bilateral"
  }
}
```

Excluded from envelope (never hashed): titles, field notes, owner IDs, names, timestamps, images, prompts, visibility, Reliquary data.

## Canonicalization rules

| Rule | Behavior |
|------|----------|
| Encoding | UTF-8 |
| Unicode strings | NFC normalization |
| Object keys | Sorted UTF-16 lexical order |
| JSON numbers | **Forbidden** in identity — use measurement objects or decimal strings |
| Measurements | `{ "value": "1250", "unit": "millimeter" }` — keys sorted to `unit`, `value` |
| Booleans | JSON `true` / `false` |
| Null vs absent | Distinct — omit optional fields rather than null unless null is semantic |
| Ordered arrays | Preserve order (`lineage`) |
| Unordered sets | Keys `traits`, `symbionts`, `habitatMarkers`, `producers`, `links` — sort elements by canonical JSON string |
| Serialization | Compact JSON, no insignificant whitespace |

## Algorithm

`SHA-256` over canonical serialized envelope → 64 lowercase hex characters.

## Display code

Format: `XB1-XXXX-XXXX-XXXX-XXXX` (presentation only, not unique, not claim proof).

## Generation recipe hash

Separate schema: `xenobiology.recipe.v1` — answers “same procedural recipe?” not “same specimen identity?”

## Global uniqueness

Lives on **`XenobiologyRegistryEntry`**, not user field records.

## Immutability (future)

Public registered identities must not silently mutate fingerprints; version/migration relationships required for identity-defining changes.

## Verification

```bash
npm run test:xenobiology
```

Independent check documented in `docs/xenobiology/XENOBIOLOGY_TESTING.md`.
