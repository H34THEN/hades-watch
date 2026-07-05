# AUXILIARY PANZER — Random Generation

Implementation: `src/lib/arcane-tools/auxiliary-panzer/randomizer.ts`

## Modes

- **full** — species, class, background, abilities, persona, overlay, theme
- **identity** — name prompts and appearance seeds
- **mechanics** — species/class/background/abilities/skills
- **persona** — traits, ideals, bonds, flaws, goals
- **avatar** — frame, pose, palette seed
- **hades_overlay** — callsign, registry flavor, HUD theme

## Principles

- Every result is editable before save
- No forced optimization unless user enables coherent suggestions
- Roll log stored when saved from random flow
- Avoid stereotyping species/background/class combinations

Callsign tables: `AUXILIARY_PANZER_CALLSIGN_FRAGMENTS` + `AUXILIARY_PANZER_CALLSIGN_SUFFIXES`
