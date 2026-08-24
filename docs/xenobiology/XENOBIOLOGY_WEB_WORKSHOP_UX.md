# Xenobiology Web Workshop UX (Phase W1)

Website-first information architecture for the canonical Xenobiology workshop.
Companion devices remain an optional field uplink. Reliquary stays outside website sync.

## Canonical workflow

```
SEED → SYNTHESIZE → REVIEW → SAVE PRIVATE RECORD
  → REFINE / CONSULT EID0LON → SEAL IDENTITY → OPTIONALLY NAME → OPTIONALLY PUBLISH → COMPENDIUM
```

The UI surfaces this progression without a rigid wizard. Private is the emotional and product default.

## Information architecture

```
XENOBIOLOGY (Workshop hub)
├── Create — /xenobiology/generate (+ blank /xenobiology/new)
├── Private Records — /xenobiology/my-records → /xenobiology/record/[id]
├── Compendium — /compendium
├── Field Uplink — /xenobiology/companion
└── Arcane Assistance — EID0LON Xenobiologist (contextual + Arcane Tools)
```

Hub hierarchy: **Enter the Forge** (primary) → Compendium / Private Records (secondary) → Field Uplink / Naming / EID0LON (utility).

## State hierarchy (display)

Mapped to existing domain fields — not new enums:

| Dimension | Values shown |
|-----------|----------------|
| Visibility | Private / Published observation (active `XenobiologyPublication`) |
| Identity | Unsealed / Sealed / Locked (after Compendium registration) |
| Naming | Unnamed / Canonical (registry names) |
| Synthesis | Xeno Engine v1 / Manual / imported |
| Assistance | None / EID0LON consulted (provenance heuristic) |

## Provenance presentation

Record pages lead with human-readable provenance (engine, science mode, assistance, identity).
Protocol IDs, recipe hashes, and full fingerprints live under **Advanced technical details**.

## EID0LON relationship

- Engine: authoritative deterministic synthesis
- EID0LON: interpretation / ideation / handoff assistance
- Copy prefers **Consult EID0LON** over implying AI authorship of sealed identity

## Publication boundary

Route: `/xenobiology/record/[recordId]/publish`

Review summarizes what becomes public vs remains private, withdrawal semantics, and requires consent
checkboxes before register & publish. Cancel returns to the private field record.

## Companion position

`/xenobiology/companion` is **Field Uplink**: sparse device list, sync boundaries, Reliquary notice.
No App Link / Android linking work in this phase.

## Reusable components introduced

- `XenobiologyWorkshopNav`
- `XenobiologyRecordStateRail` (+ `buildRecordStateChips`)
- `XenobiologyProvenanceSummary`
- `XenobiologyFieldRecordDossier`
- `XenobiologyWorkflowStrip` (in shell)

## Publication → Compendium handoff (W1 → W2)

After explicit publication review and consent, owners should land in the public archive:

- **View in Compendium** — `/compendium/specimen/[fullFingerprint]`
- **Continue research** — return to private field record
- **Return to workshop** — `/xenobiology`

Public dossiers show only published fields. Private notes, Companion metadata, and Reliquary data remain out of the archive.
See `XENOBIOLOGY_COMPENDIUM_UX.md` for public dossier IA.

## Browser QA

Interactive workshop → publication → Compendium validation is automated in W3.

W3.5 adds browser accessibility regression coverage for CommandButton names, single-root CTAs, and identity form labels (not a full WCAG audit claim).

See `docs/xenobiology/XENOBIOLOGY_BROWSER_QA.md`.

Run: `npm run test:xenobiology:e2e`

## Deferred

- Android App Link completion / release certificate
- Android companion UI
- Companion media sync
- Image pipeline
- Phase 9 companion product expansion
- Per-specimen public science-ledger / EID0LON disclosure (not in current publication contract)
