# Forum Quests

Forum Quests turn safe forum participation into lightweight MMO objectives without rewarding spam.

## Route

- `/community/forums/quests` — **FORUM QUESTS // RELAY THREADS**

## Seed

```bash
npm run db:seed:forum-quests
```

Idempotent script: `prisma/scripts/seed-forum-quests.ts`

Seeds 12 starter quests under `MmoPlayFunction` slug `forum-quests`.

## Models

- `MmoPlayablePrompt` (`functionSlug: forum-quests`)
- `MmoPlayableSubmission` — completion/submission records
- `MmoFieldLog` — public on auto-complete/approval; private on pending review
- `RewardGrant` / `RewardMapping` — via `processSourceRewards`

## Completion behavior

| Proof style | Behavior |
|-------------|----------|
| Participation marker | Mark complete → Field Log → reward hook (no review) |
| Forum thread/reply link | Submit URL + note → `PENDING` → Archivist review |
| Manual review | Submit note/URL → `PENDING` → Archivist review |
| Automatic forum event | Quote-reply hook (echo quests) |

### Echo quests (quote-reply)

- **Quote a Signal Constructively** (`forum-quest-quote-signal`)
- **Receive an Echo** (`forum-quest-receive-echo`)

When an approved user posts a quote-reply (`quotedCommentId` set), `tryRecordQuoteEchoQuests` in `src/lib/mmo/forum-quest-hooks.ts`:

1. Creates `PENDING` submissions for quoter and quoted author
2. Creates **private** Field Logs (no quote body copied)
3. Queues `PENDING_REVIEW` rewards — **not auto-granted**
4. One eligible echo per weekly window per quest (cooldown)

Manual completion is blocked for echo-auto quests.

## Archivist review

Review-required submissions appear in `/admin/archivist` under **Forum Quests**.

On **approve**: public Field Log, reputation, reward grant pipeline, audit log.

On **reject/revision**: no public reward; proof stays private.

## Safety

Do not reward spam, pile-ons, harassment, doxxing, or private screenshots. High-impact contributions require review.

## Related docs

- [FIELD_LOGS.md](./FIELD_LOGS.md)
- [REWARD_GRANTS.md](./REWARD_GRANTS.md)
- [ARCHIVIST_ADMINISTRATOR.md](./ARCHIVIST_ADMINISTRATOR.md)
