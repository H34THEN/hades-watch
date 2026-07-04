# Relic Zone

Player-facing Profile World editor. Public output is **Profile World**.

## Routes

| Route | Purpose |
|-------|---------|
| `/profile/relic-zone` | Relic Zone editor (owner) |
| `/profile/world` | Owner preview of published Active Relic |
| `/profile/world/[callsign]` | Public Profile World |

## Core docs

- [RELIC_ZONE_PROFILE_WORLD_CUSTOMIZATION.md](./RELIC_ZONE_PROFILE_WORLD_CUSTOMIZATION.md) — frames, themes, safety
- [PROFILE_WORLD_MODULES.md](./PROFILE_WORLD_MODULES.md) — module content, templates, edit flow

## Module behavior (summary)

Every toggle in **Relic Modules** must affect the live preview:

- **Encrypted Biography** (`bio`) — dossier-style public bio panel
- **Cipher Standing** (`ciphers`) — relay status + dossier cipher progress
- **Net Neighbor Links** (`links`) — approved 88×31 / banner links

Save **Draft** → `UserProfileCustomization.relicDraftConfig`  
**Publish** → `RelicBuild` + `ProfileWorld.moduleConfig` wrapper

## Code

```txt
src/app/profile/relic-zone/page.tsx
src/components/profile/RelicZoneEditorPage.tsx
src/lib/queries/relic-zone.ts
src/lib/actions/relic-zone.ts
```
