# Mission Completion Pipeline

End-to-end flow from mission page to Profile World Mission Records.

```
/mmo/missions/[slug] → join → complete OR submit proof
  → MissionParticipation / MissionSubmission saved
  → MmoFieldLog (safe template, no submission body)
  → reward hook (grant or deferred)
  → revalidate /profile/world, /profile/relic-zone
  → Mission Records panel reads dossier.history.recentMissions
```

## Join

`joinMissionAction` creates or updates `MissionParticipation` (`Joined` / `InProgress`).

## Direct complete

`completeMissionAction` (`src/lib/actions/mmo.ts`):

- Requires joined/in-progress participation
- Sets status `Completed`, `completedAt`
- Calls `recordMissionCompletionFieldLog`
- Revalidates profile world paths

## Submit for review

`submitMissionProofAction` (`src/lib/actions/missions.ts`):

- Creates `MissionSubmission` with status `Pending`
- Keeps participation `InProgress`
- Creates **private** field log via `recordMissionSubmissionFieldLog`
- Revalidates profile paths

## Approve / reject

`approveMissionSubmissionAction` / `rejectMissionSubmissionAction`:

- Approve: marks participation `Completed`, grants configured badges, public field log
- Reject: submission rejected; no Mission Records row

## Mission Records acceptance

Only **completed** participations appear. Pending, rejected, and in-progress missions are excluded.

## Archivist feed

Pending `MissionSubmission` rows surface at `/admin/archivist` with **Open Mission Admin** action.

## Manual test

1. Seed missions: `npm run db:seed:missions`
2. Join and complete a read-only mission at `/mmo/missions/[slug]`
3. Refresh `/profile/relic-zone` — Mission Records should list the mission
