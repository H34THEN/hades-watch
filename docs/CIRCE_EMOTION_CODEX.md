# CIRCE Emotion Codex

Routes:

- `/arcane-tools/circe/codex` (alias: `/emotion-codex`)
- `/arcane-tools/circe/codex/[taxonomyId]`

Private glossary from `CirceEmotionTaxonomy` with user-scoped usage counts.

## Card labels (safe)

- Tone Family, Signal Form, Body Echoes, Color Echoes, Signal Strength, Support Tools, Recent Appearances

## Avoid

Diagnosis language, color meaning claims, Pokémon names/assets/trade dress, “type advantage” framing.

Safe phrasing: “This tone appeared with these colors in your private entries.”

Helper: `src/lib/circe/codex.ts`

See also: [CIRCE_SIGNAL_CARDS.md](./CIRCE_SIGNAL_CARDS.md), [CIRCE_EMOTION_TAXONOMY.md](./CIRCE_EMOTION_TAXONOMY.md)
