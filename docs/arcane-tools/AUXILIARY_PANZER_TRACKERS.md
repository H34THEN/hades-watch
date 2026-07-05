# AUXILIARY PANZER — Trackers

Phase 2 play trackers live on the character draft and in `playStateJson`.

## Fields

| Field | Location | Purpose |
|---|---|---|
| `currentHitPoints` | column | Current HP |
| `temporaryHitPoints` | column | Temp HP buffer |
| `maxHitPoints` | column | Max HP |
| `hitDice` | column | Hit die notation |
| `playStateJson.hitDiceUsed` | JSON | Used hit dice count |
| `playStateJson.deathSaves` | JSON | Optional death save tracker |
| `playStateJson.pinnedSpellIds` | JSON | Pinned spells in play mode |
| `spellcasting.spellSlots[].used` | JSON | Per-level slot usage |
| `feature.uses` | JSON arrays | Feature charge counters |

## Rest helpers

- **Short Rest** — resets `short_rest` features; clears death save counters
- **Long Rest** — resets `short_rest`, `long_rest`, `daily` features; spell slots; hit dice used; death saves
- **Session Reset** — resets `session` features

Copy: *Reset helpers use your saved tracker settings. Adjust anything your table handles differently.*

## Implementation

Logic in `src/lib/arcane-tools/auxiliary-panzer/trackers.ts`. Patches via `patchAuxiliaryPanzerCharacterAction`.
