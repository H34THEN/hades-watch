# Xenobiology Privacy

## Summary

Xenobiology separates **local companion data**, **private server records**, and **public Compendium publication**. Nothing becomes a public discovery merely because it was recorded.

## Visibility boundaries

### LOCAL (companion)

- Exists only on the user's device in Xenobiome Forge companion projects.
- Hades Watch has no access to local vault contents.
- Offline use does not require website connectivity.

### PRIVATE (future server)

- Account-synced record visible only to the owner.
- Not searchable, not indexable, not exposed in Compendium metadata.
- Default for future website record storage.

### UNLISTED (future server)

- Server-hosted record with direct-link semantics to be policy-defined.
- Not publicly searchable; not in sitemap.

### PUBLIC (Compendium)

- Explicitly published Compendium record.
- Subject to future moderation rules.
- Never the default visibility.

## Publishing

Publishing to the Compendium will always be a **separate, explicit action**. Private material will not appear in the Compendium.

## Stygian Reliquary

The Stygian Reliquary belongs entirely to the local Xenobiome Forge companion.

Hades Watch does **not**:

- receive Reliquary contents
- synchronize Reliquary contents
- back up Reliquary contents
- decrypt Reliquary contents
- recover Reliquary contents

Future Xenobiology sync will **not** include:

- passwords
- private keys
- recovery codes
- API credentials
- access tokens
- vault records
- encrypted credential bundles

Constants: `RELIQUARY_BOUNDARY_*` in `src/lib/xenobiology/constants.ts`.

## What we do not claim

- Private server storage is **not** end-to-end encrypted unless explicitly implemented and documented later.
- Avoid vague “secure” marketing without implementation backing.

## Phase 1 pages

- Forge (`/xenobiology`): approved-user gated; no record data in metadata.
- Compendium (`/compendium`): public-readable landing; no user data displayed.
