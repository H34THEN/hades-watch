# Arcane Tools

Private utilities and companion systems for approved operatives.

## Hub

- `/arcane-tools` — Arcane Tools hub

## Live tools

- **CIRCE** — `/arcane-tools/circe` — private emotional telemetry, body tracking, mood colors, color strands, analytics, patterns, regulation
- **0RVCL3** — `/arcane-tools/0rvcl3` — 78-card Hades Watch tarot terminal for symbolic reflection and private saved readings
- **GL1TCH LEXICON** — `/arcane-tools/gl1tch-lexicon` — algospeak, leetspeak, and online speech drift glossary with timeline and reviewed submissions
- **AUXILIARY PANZER** — `/arcane-tools/auxiliary-panzer` — tabletop character forge: build, randomize, save, and export private fantasy dossiers
- **SIGILVEIN** — `/arcane-tools/sigilvein` — Elder Futhark rune scanner, glyph archive, Daily Glyph, Signal Ledger, private signal casting (reflective tool, not prophecy)
- **ASCLEPIAN ATLAS** — `/arcane-tools/asclepian-atlas` — private full-body check-ins, sensation mapping, body signal journal (**not diagnosis**; standalone from CIRCE)
- **K0R34D3R** — `/arcane-tools/k0r34d3r` — RSVP focused reading for pasted text, PDFs, EPUBs, article links, and a private 5-item reader shelf
- **XENOBIOME FORGE** — `/xenobiology` (alias `/arcane-tools/xenobiome-forge`) — Underwatch Xenobiology Field Terminal: chart worlds, draft specimen dossiers, prepare Compendium publication (**private by default**)

## Xenobiology / field science

- XENOBIOME FORGE — see `docs/xenobiology/XENOBIOLOGY_PRODUCT_SPEC.md`, `docs/xenobiology/XENOBIOLOGY_ARCHITECTURE.md`, `docs/xenobiology/XENOBIOLOGY_PRIVACY.md`
- Public Compendium — `/compendium` (MMO navigation)

## Body tracking

- ASCLEPIAN ATLAS — see `docs/arcane-tools/ASCLEPIAN_ATLAS_FULL_BODY_CHECK_IN.md`, `docs/arcane-tools/ASCLEPIAN_ATLAS_IMPLEMENTATION.md`, `docs/arcane-tools/ASCLEPIAN_ATLAS_SAFETY.md`

- GL1TCH LEXICON — see `docs/arcane-tools/GL1TCH_LEXICON.md`

## Character / Dossier tools

- AUXILIARY PANZER — see `docs/arcane-tools/AUXILIARY_PANZER_IMPLEMENTATION.md`, `docs/arcane-tools/AUXILIARY_PANZER_CHARACTER_BUILDER.md`

## Reflective tools

- CIRCE, 0RVCL3, SIGILVEIN — see `docs/arcane-tools/SIGILVEIN_READER.md`, `docs/arcane-tools/SIGILVEIN_DAILY_GLYPH.md`, `docs/arcane-tools/SIGILVEIN_SIGNAL_LEDGER.md`, `docs/arcane-tools/SIGILVEIN_SAFETY.md`

## Future (placeholder cards only)

- Signal Reader
- 4R3S
- Device Sync

## Navigation

Top banner section **Arcane Tools** appears after **Archive**.

Tool list is centralized in `src/lib/arcane-tools/registry.ts`:

- `getArcaneToolsForNav()` — ARCANE dropdown (desktop + mobile)
- `getArcaneToolsForHub()` — `/arcane-tools` hub cards
- `getArcaneToolsForHomepage()` — homepage quick links

Active nav tools (2026-08-21): Arcane Tools Hub, CIRCE, SIGILVEIN, 0RVCL3, AUXILIARY PANZER, GL1TCH LEXICON, ASCLEPIAN ATLAS, K0R34D3R, XENOBIOME FORGE.
