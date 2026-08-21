# Xenobiology Discovery Registry

## Phase 2 status

Database foundation exists. **No public registration endpoint is active.**

## Future transactional flow (Phase 3)

1. Authenticate caller
2. Validate identity schema
3. Normalize canonical identity payload
4. Recompute SHA-256 server-side
5. Confirm supplied fingerprint if provided
6. Begin DB transaction
7. Attempt unique `XenobiologyRegistryEntry` insertion
8. Create `XenobiologyDiscoveryClaim` in same transaction
9. On unique conflict, load existing registry entry and claim
10. Commit
11. Return explicit outcome

## Identity immutability (future)

Once a canonical identity is registered publicly, identity-defining edits must not silently mutate its fingerprint. Future systems create a new identity version, record version, or explicit migration relationship. Titles and journal notes never change fingerprints.

## Global uniqueness location

**`XenobiologyRegistryEntry`** owns `@@unique([identitySchemaVersion, fullFingerprint])`.

**`XenobiologyRecord.fullFingerprint`** is indexed but **not** unique — multiple users may hold equivalent private records.

## Claims

One first-discovery claim per registry entry. Naming, Edicts, achievements, and rewards are out of scope until policy decisions are approved.
