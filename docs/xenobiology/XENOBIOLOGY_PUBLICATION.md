# Xenobiology Publication (Phase 3)

Publication is explicit and separate from private field records, identity sealing, and first-discovery registration.

## Boundary

- **Private field record** — owner working document; never queried by public Compendium helpers.
- **Seal identity** — stores canonical identity and fingerprint on the private record; not publication.
- **Register & publish** — atomic registry resolution plus `XenobiologyPublication` for approved public fields only.

## Public fields

Required at publication review:

- entity type (from sealed identity)
- fingerprint / display code
- discovery source
- discoverer attribution (via registry claim)

Optional user-selected:

- public title (non-canonical display copy)
- public summary
- selected public field note

## Withdrawal

Users may withdraw their own publication. This removes the observation from normal Compendium listings but preserves the registry entry and first-discovery claim.

## Route

Publication review: `/xenobiology/record/[recordId]/publish`

Public detail: `/compendium/specimen/[fullFingerprint]` (full SHA-256 required; display code is not globally unique).
