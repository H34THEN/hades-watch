# Reward Grants

Player-visible record of reward hook outcomes from missions, Dead Drops, and mapped sources.

## Model

`RewardGrant` tracks:

- `userId`, optional `characterId`
- `rewardSlug`, `rewardType` (uses `RewardMappingRewardType`)
- `sourceType`, `sourceSlug`, optional `sourceId`
- `status`: `PENDING_REVIEW` | `GRANTED` | `REVOKED` | `DEFERRED` | `DUPLICATE_SKIPPED`

Unique per user + source + reward prevents duplicate one-time grants.

## Pipeline

`src/lib/rewards/reward-pipeline.ts`:

- `processSourceRewards` — reads `RewardMapping` for a source, grants or marks pending
- `recordInlineRewardGrant` — records grants from Dead Drop inline hooks
- `approvePendingRewardGrants` — approves pending grants after moderator review

## Seed

```bash
npm run db:seed:starter-rewards
```

Defines starter badges, titles, relic fragments (`MmoLoot` type `relic`), avatar unlock hooks, and mappings for field-care Dead Drops and starter missions.

## Visibility

- `/mmo/field-log` — player trace including reward rows
- `/profile/dossier/history` — recent grants via `RewardGrantList`
- `/admin/archivist` — pending `PENDING_REVIEW` grants

## Duplicate prevention

One-time mappings use unique `RewardGrant` rows. Re-completing marks `DUPLICATE_SKIPPED` without re-granting badges/titles/loot.

## Review-required

Review-required mappings create `PENDING_REVIEW` grants until approval. No unsafe auto-grants.

See also [REWARD_HOOKS.md](./REWARD_HOOKS.md), [FIELD_LOGS.md](./FIELD_LOGS.md).
