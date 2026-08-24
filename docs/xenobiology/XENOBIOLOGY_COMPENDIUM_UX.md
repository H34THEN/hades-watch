# Xenobiology Compendium UX (Phase W2)

Public archive presentation for sealed, deliberately published Xenobiology discoveries.
The website workshop remains the private half of the product; the Compendium is the public scientific record.

## Purpose

Answer for visitors:

- what was discovered
- why it is interesting
- why the record is trustworthy
- what is named vs unnamed
- what remains private

## Information architecture

```
/compendium
├── Browse (search + naming filter + classifications)
├── /compendium/{fauna|flora|biomes|planets|ecosystems|clades}
└── /compendium/specimen/[fullFingerprint]  ← public discovery dossier
```

Authenticated companions:

- `/xenobiology/my-naming-claims`
- owner affordances on dossiers they own

## Discovery cards

Hierarchy:

1. Classification + naming state
2. Canonical name or Unnamed Signal
3. Observation title / short summary
4. Discoverer + published date
5. Display fingerprint (secondary)

Cards use a single primary click target to the dossier.

## Public dossier layers

1. **Identity** — classification, sealed display fingerprint, discoverer, registered date
2. **Naming record** — canonical / pending / unnamed + observation title + public name history
3. **Scientific profile** — public summary/note + humanized sealed identity traits (type-specific)
4. **Science ledger** — archive vocabulary definitions (GROUNDED → CONFLICT)
5. **Provenance** — human-readable synthesis/identity/assistance/publication/discovery
6. **Advanced technical details** — full fingerprint, schema, recipe hash
7. **Related archive** — more in classification / more by discoverer (when available)

## Science ledger

Per-specimen synthesis ledger entries are **not** part of the current public publication contract.
The dossier explains the vocabulary so visitors can understand workshop science language without inventing specimen scores.

## Provenance & EID0LON

- Deterministic sealed identity is authoritative in public view.
- Assistance is shown as **Not disclosed in public archive** — private EID0LON consultation is not inferred or claimed publicly.
- Never: “Created by EID0LON.”

## Discoverer attribution

Public-safe only:

- display name (callsign or public-safe name)
- optional public profile href when character is public

Never: email, device IDs, Companion tokens, internal user IDs in public view models.

## Naming

Public states: `unnamed` | `pending_review` | `named`

Name history shows public designation changes only — no moderator notes or private rejection text.

## Owner affordances

When signed-in owner matches discovery/publication:

- Open private record
- Manage publication
- Naming status
- Continue research

Hidden for anonymous visitors and unrelated users.

## Search / filter

Server-side against published fields only:

- public title / summary / selected public field note
- canonical common/scientific name
- display fingerprint / fingerprint prefix

Naming filters: all | named | unnamed | pending

## Privacy boundary

Public helpers must not serialize:

- private field notes
- generation recipe/result payloads
- EID0LON private provenance blobs
- Companion tokens / device metadata
- Reliquary
- emails / owner IDs

Regression: `scripts/test-xenobiology-compendium-public.ts`

Browser-level privacy and ownership checks: `npm run test:xenobiology:e2e` (see `XENOBIOLOGY_BROWSER_QA.md`).

## Deferred

- Per-specimen public science ledger publication
- Public EID0LON assistance disclosure field
- Richer ecological graph relationships
- Image / media pipeline
- Android / Companion Phase 9
