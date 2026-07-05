# AUXILIARY PANZER — Data Model

## `AuxiliaryPanzerCharacter`

Private user character sheet stored in PostgreSQL.

Key fields:
- Identity: `characterName`, `playerName`, species/class/background IDs and denormalized names
- Mechanics: `abilityScoresJson`, `abilityGenerationMethod`, `proficiencyBonus`, skills/saves JSON
- Vitals: AC, HP, speed, initiative, hit dice
- Loadout: `equipmentJson`, `attacksJson`, `currencyJson`
- Features: class/species/background/feats JSON arrays
- Spellcasting: `spellcastingJson` (user-entered spells, no proprietary text)
- Presentation: `overlayJson`, `avatarJson`, `themeJson`
- Lifecycle: `buildStatus` (draft | complete | archived), `deletedAt` soft delete

Migration: `prisma/migrations/20260705010000_auxiliary_panzer`

Catalog options remain in TypeScript seed files (not DB) for MVP.
