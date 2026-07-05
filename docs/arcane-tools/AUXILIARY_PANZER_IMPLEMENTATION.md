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

JSON (`auxiliary-panzer-character-v1`) and Markdown via `/characters/[id]/export`.

## Canonical blueprint

See [AUXILIARY_PANZER_CHARACTER_BUILDER.md](AUXILIARY_PANZER_CHARACTER_BUILDER.md).
