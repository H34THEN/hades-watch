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

## Expanded play (Daily Signals, Faction Calls, Public Works)

Created in `src/lib/actions/expanded-play.ts`:

- Daily auto-complete: `[callsign] answered a Daily Signal.` (template per prompt)
- Rest: `[callsign] logged a Rest Signal.`
- Faction submit (private): `[callsign] submitted a Weekly Faction Call for review.`
- Public Works submit (private): `[callsign] filed a Public Works signal for review: [task title].`
- Public Works approved: `[callsign] completed a Public Works task: [task title].`

## Forum Quests & Guild Projects

Created in `src/lib/actions/expanded-play.ts` and `src/lib/mmo/forum-quest-hooks.ts`:

- Forum auto-complete: per-prompt templates (e.g. `[callsign] welcomed a signal into the forum relay.`)
- Forum pending (private): `[callsign] submitted a Forum Quest signal for review.`
- Echo quote (private, no quote body): `[callsign] echoed a signal through the forum relay (review pending).`
- Guild pending (private): `[callsign] filed a Guild Project signal for review: [project] ([guild]).`
- Guild approved: `[callsign] helped a guild cell stabilize a project.`

## Volunteer Board

Created in `src/lib/actions/volunteer-board.ts`:

- Offer filed: `[callsign] offered skills to the Volunteer Board.`
- Request filed (private pending): `[callsign] filed a volunteer help signal.`
- Listing approved: `[callsign] had a Volunteer Board listing approved.`
- Response accepted: `[callsign] completed a community support signal.`

See [VOLUNTEER_BOARD.md](./VOLUNTEER_BOARD.md).

Private proof body, URLs, and review notes are **never** shown in public feeds or Archivist summaries.

## UI

Recent logs: `/mmo/field-log` — filters include Daily Signals, Faction Calls, Public Works, **Forum Quests**, **Guild Projects**, missions, Dead Drops, rewards, pending.

Dossier summary: `/profile/dossier/history`

Mission Records does not expose full field log text in the panel (title + completion date only).
