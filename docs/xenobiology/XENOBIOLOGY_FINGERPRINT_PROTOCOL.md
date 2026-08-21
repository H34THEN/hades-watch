# Xenobiology Fingerprint Protocol (Foundation)

## Status

**Phase 1:** Terminology and architecture only. **No hashing implementation.**

Phase 2 will implement canonical payload definition, SHA-256 fingerprinting, and test vectors.

## Purpose

Specimen fingerprints establish **stable public identity** independent of:

- display names
- images
- timestamps
- account ownership

User-facing copy: **Names can change. Identity persists.**

A user-selected name is **never** the identity key.

## Identity kinds

### 1. Local Record ID

- **Scope:** Companion local storage
- **Format:** Random UUID
- **Purpose:** Reference local drafts before sync

### 2. Specimen Fingerprint

- **Scope:** Public Compendium identity
- **Future algorithm:** SHA-256 over canonical identity payload
- **Purpose:** First-discovery claims, deduplication, stable URLs

### 3. Generation Recipe Hash

- **Scope:** Procedural generation provenance
- **Future algorithm:** Hash of exact generation recipe JSON
- **Purpose:** Link workshop output to reproducible recipes

### 4. Server Compendium ID

- **Scope:** Hades Watch database
- **Format:** Server-assigned identifier
- **Purpose:** Internal joins, moderation, attribution records

## Canonical payload (Phase 2)

To be defined in `integration/xenobiology/schemas/` with:

- Field ordering rules
- Normalization (unicode, numeric precision)
- Excluded fields (names, media URLs, owner IDs)
- Version byte or schema version prefix

## First Signal Registry

The Forge UI exposes **First Signal Registry** as planned capability. Claims will reference specimen fingerprints, not names.

## Test vectors (Phase 2)

`integration/xenobiology/test-vectors/` will contain:

- Minimal specimen payloads
- Expected fingerprint outputs
- Edge cases (nested clades, biome references)

## Related docs

- `XENOBIOLOGY_ARCHITECTURE.md` — identity table
- `XENOBIOLOGY_POLICY_DECISIONS.md` — claim and naming policy (open questions)
