# AUXILIARY PANZER — Implementation

Live routes under `/arcane-tools/auxiliary-panzer`.

## Architecture

- **Catalogs:** TypeScript seed data in `src/lib/arcane-tools/auxiliary-panzer/seed-data/`
- **Characters:** Prisma `AuxiliaryPanzerCharacter` — private, user-scoped
- **Actions:** `src/lib/actions/auxiliary-panzer.ts`
- **UI:** `src/components/arcane-tools/auxiliary-panzer/*`

## Builder

15-step wizard: Mode → Identity → Species → Class → Background → Abilities → Skills → Vitals → Loadout → Spells → Traits → Persona → Avatar → Theme → Review.

Ability methods: standard array, point spread, point buy, random roll (4d6 drop lowest), manual.

## Randomizer

`/arcane-tools/auxiliary-panzer/random` — full, identity, mechanics, persona, avatar, Hades overlay modes.

## Export

JSON (`auxiliary-panzer-character-v2`) and Markdown via `/characters/[id]/export` with optional tracker/notes/avatar toggles.

## Phase 2 — Play dossier

| Route | Purpose |
|---|---|
| `/characters/[id]/play` | Play Table Mode — HP, slots, features, rests |
| `/characters/[id]/level-up` | Advance Protocol |
| `/characters/[id]/notes` | Session log |
| `/characters/[id]/print` | Print view |

See also:

- [AUXILIARY_PANZER_PLAY_TABLE_MODE.md](AUXILIARY_PANZER_PLAY_TABLE_MODE.md)
- [AUXILIARY_PANZER_LEVEL_UP_PROTOCOL.md](AUXILIARY_PANZER_LEVEL_UP_PROTOCOL.md)
- [AUXILIARY_PANZER_TRACKERS.md](AUXILIARY_PANZER_TRACKERS.md)

## Canonical blueprint

See [AUXILIARY_PANZER_CHARACTER_BUILDER.md](AUXILIARY_PANZER_CHARACTER_BUILDER.md).
