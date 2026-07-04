# Field Logs (MMO)

Safe narrative entries written when missions and Dead Drops complete.

## Model

`MmoFieldLog` — userId, optional characterId, message, visibility (`private` | `approved_users` | `public`).

## Mission templates

Created in `src/lib/missions/completion-hooks.ts`:

- Complete: `[callsign] completed [missionTitle].`
- Submit (pending): `[callsign] submitted a field mission for review: [missionTitle].` (private)
- Approved: `[callsign] filed a mission record with the Dead Index: [missionTitle].`

Submission body, URLs, and private proof are **never** logged.

## Dead Drops

Text MMO actions create field logs via `src/lib/mmo/text-mmo-rewards.ts` when drops are marked ready or submissions approved.

## Visibility defaults

| Event | Default visibility |
|-------|-------------------|
| Auto-complete mission | `approved_users` |
| Pending mission submission | `private` |
| Approved mission | `approved_users` |
| Simple Dead Drop mark ready | per drop config |

Public field logs require explicit opt-in and safe content.

## UI

Recent logs: `/mmo/field-log` — player-centric Dead Index trace with filters (missions, Dead Drops, rewards, pending).

Dossier summary: `/profile/dossier/history`

Mission Records does not expose full field log text in the panel (title + completion date only).
