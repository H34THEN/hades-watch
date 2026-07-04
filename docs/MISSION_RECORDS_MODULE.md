# Mission Records Module

Profile World / Relic Zone module showing completed field objectives under the **Mirror Chamber** column.

## Module key

| Layer | Key |
|-------|-----|
| Visibility toggle | `missions` (in `modules[]`) |
| Content config | `moduleData.missionRecords` |

Display name: **MISSION RECORDS**

## Layout

Desktop and mobile:

```txt
[ Mirror Chamber ]   ← character_card / AvatarHudFrame
[ Mission Records ]  ← missions module, same column width
```

Mission Records uses matching HUD frame styling (`mission-records.module.css`) — same width as Mirror Chamber, aligned vertical stack in the right aside column.

## Data sources (read-only)

Mission completions cannot be faked in the editor.

| Source | Field |
|--------|-------|
| Completed participations | `dossier.history.recentMissions` where `status === Completed` or `completedAt` set |
| Mission badges | `dossier.missionBadges` (excludes `Rejected`) |
| Faction mark | `dossier.faction` / alliance membership |

Helper: `src/lib/profile/mission-records.ts`

## Editable presentation fields

Stored in `moduleData.missionRecords`:

```json
{
  "title": "MISSION RECORDS",
  "intro": "Field objectives, completed protocols...",
  "displayMode": "full",
  "showFactionMarks": true,
  "showRewards": true,
  "showDates": true
}
```

- **displayMode:** `compact` | `full` | `timeline`
- User cannot edit mission titles, slugs, completion dates, or badge grants

## Starter / zero state

When no completed missions exist and the module is enabled:

- Headline: `NO COMPLETED MISSIONS RECORDED YET`
- Explanatory body copy
- Five **Preview Template** rows (pending echo labels — not fake completions)
- CTAs: `/mmo/missions`, `/mmo/assignments`

Template rows are labeled `Preview Template` / `Pending Echo` and never show completion dates.

## Public render

- Enabled + no completions → polished filler template (no editor-only hints on public view)
- Enabled + completions → real records with optional dates, faction marks, rewards
- Disabled → hidden entirely
- Private/rejected mission data never shown

## Code locations

| File | Role |
|------|------|
| `src/components/profile/modules/MissionRecordsPanel.tsx` | Render |
| `src/components/profile/relic-editors/MissionRecordsEditor.tsx` | Relic Zone editor |
| `src/lib/profile/mission-records.ts` | Data helpers + template rows |
| `src/components/profile/ProfileWorldView.tsx` | Aside column layout |

## Related

- [PROFILE_WORLD_MODULES.md](./PROFILE_WORLD_MODULES.md)
- [RELIC_ZONE.md](./RELIC_ZONE.md)
