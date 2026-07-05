# AUXILIARY PANZER — Level-Up Protocol

Advance Protocol (`/arcane-tools/auxiliary-panzer/characters/[id]/level-up`) guides level increases without a full builder pass.

## Flow

1. Review current level
2. Choose new level
3. Proficiency bonus (auto-derived)
4. HP increase helper
5. Level feature slot (user-entered note)
6. Spellcasting update note
7. ASI / feat note
8. Advance notes
9. Confirm and save

## Storage

- Updates `level`, `proficiencyBonus`, HP fields, `classFeatures`, `notes`
- Appends to `levelHistoryJson`

## Alias

`/characters/[id]/advance` redirects to `/level-up`.

## Licensing

No proprietary class progression text is seeded. Placeholders only.
