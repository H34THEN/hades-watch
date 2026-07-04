# Mission System

Field missions live under `/mmo/missions` and use the existing Prisma quest models (`Mission`, `MissionParticipation`, `MissionSubmission`).

## Display

- **Index:** `/mmo/missions` — First Descent + Underwatch Civic Action lists; empty state links to assignments/play.
- **Detail:** `/mmo/missions/[missionSlug]` — lore, objective, proof style, safety note, join/complete/submit actions.

## Seed

```bash
npm run db:seed:missions
```

Runs `seed-missions-first-descent.ts` and `seed-missions-underwatch-civic-action.ts` idempotently. Does **not** seed fake completions.

## Completion paths

| Path | When | Result |
|------|------|--------|
| Direct complete | Read-only / auto-complete missions | `MissionParticipation` → `Completed`, field log, reward hook |
| Submit proof | Review-required missions | `MissionSubmission` → `Pending`, private field log |
| Admin approve | Moderator review | Participation completed, public field log, badges/rewards |

## Profile integration

**Mission Records** (`missions` module) reads `dossier.history.recentMissions` — only `Completed` participations, sorted by `completedAt`.

See [MISSION_COMPLETION_PIPELINE.md](./MISSION_COMPLETION_PIPELINE.md), [FIELD_LOGS.md](./FIELD_LOGS.md), [REWARD_HOOKS.md](./REWARD_HOOKS.md).

## Safety

Missions are fictional, lawful, nonviolent, and privacy-aware. No weapons category, confrontation tactics, evasion, or sensitive proof collection.

## Code

| Area | Path |
|------|------|
| Actions | `src/lib/actions/missions.ts`, `src/lib/actions/mmo.ts` |
| Completion hooks | `src/lib/missions/completion-hooks.ts` |
| Dossier feed | `src/lib/queries/dossier.ts` |
| Mission Records UI | `src/lib/profile/mission-records.ts`, `src/components/profile/modules/MissionRecordsPanel.tsx` |
