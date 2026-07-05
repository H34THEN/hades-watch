# CIRCE Data Model

Prisma models in `prisma/schema.prisma`:

- **CirceEntry** — check-ins and regulation sessions (soft delete)
  - `emotionL1`, `emotionL2`, `emotionL3` (Phase 2)
  - `secondaryBodyAreas`, `secondaryBodySensations` (JSON, Phase 3, max 3 each)
  - `emotionalTone`, `secondaryEmotionTags` (JSON)
- **CirceEmotionTaxonomy** — L1/L2/L3 seed taxonomy
- **CirceColorPreset** — mood color presets
- **CirceRegulationTool** — regulation library metadata
- **CirceUserSettings** — per-user preferences

Body areas, sensations, and emotional tones are static reference lists in `src/lib/circe/reference-data.ts`.

## Enums

- `CirceEntryMode`: `BODY_CHECKIN`, `REGULATION`, `QUICK_NOTE`
- `CirceEntrySource`: `WEB`, `DEVICE`, `ANDROID`

## Indexes

- `[userId, createdAt]`, `[userId, localDate]`, `[userId, entryMode]`
