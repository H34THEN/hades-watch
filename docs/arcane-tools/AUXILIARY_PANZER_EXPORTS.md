# AUXILIARY PANZER — Exports

Schema: `auxiliary-panzer-character-v2` (v1: `auxiliary-panzer-character-v1`)

## JSON v2

Includes:

- `schemaVersion`, `exportedAt`, `license`, `exportOptions`
- Full character payload (filtered by options)
- `seedReferences`, `trackers`, `abilityRollLog`, `levelHistory`, `theme`, `overlay`

## Markdown v2

Table-ready sections: identity, vitals, abilities, saves, skills, attacks, spell slots, spells, traits, loadout, optional notes/session log, optional avatar metadata.

## Export options

| Option | Default |
|---|---|
| Include play trackers | yes |
| Include private notes | no |
| Include session log | no |
| Include avatar metadata | no |

## Route

`/arcane-tools/auxiliary-panzer/characters/[characterId]/export`

## Print

`/arcane-tools/auxiliary-panzer/characters/[characterId]/print` — browser print CSS, optional notes/avatar toggles.

Explicit user action only — no public sharing.

Implementation: `src/lib/arcane-tools/auxiliary-panzer/exports.ts`
