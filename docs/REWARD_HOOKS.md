# Reward Hooks (Missions & Dead Drops)

## Mission rewards

On approval or direct complete, existing badge/reputation wiring in `src/lib/actions/missions.ts` and `src/lib/actions/mmo.ts` runs.

- Review-required missions: rewards deferred until `approveMissionSubmissionAction`
- Auto-complete: grants run with completion
- Duplicate grants avoided via participation/submission status checks

If reward mapping is missing, completion still saves; UI shows reward preview on mission detail.

See also [MMO_SEED_DATA_AND_REWARD_SYSTEM.md](./MMO_SEED_DATA_AND_REWARD_SYSTEM.md), [REWARDS.md](./REWARDS.md).

## Dead Drop rewards

Field care drops (`npm run db:seed:dead-drops:real-world`) link loot slugs and reputation in `src/lib/dead-drops/field-care-seed-data.ts`.

Simple `no_submission_read_only` drops grant on **Mark Ready** via `markDeadDropRememberedAction`.

## Deferred grants

When hooks are not ready, store completion with reward status pending; document in admin reward console.

## Safety

No auto-grant of high-value or review-gated rewards before moderator approval.
