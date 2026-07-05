# Guild Projects

Cooperative, noncompetitive guild cell objectives — archive shelves, zine walls, accessibility passes, salons, cipher circles, and Net Neighbor rings.

## Routes

- `/community/guilds/projects` — template discovery (no submissions)
- `/community/guilds/[guildSlug]/projects` — file contributions (membership required)

## Seed

```bash
npm run db:seed:guild-projects
```

Idempotent script: `prisma/scripts/seed-guild-projects.ts`

Seeds 10 project templates under `MmoPlayFunction` slug `guild-projects`.

## Models

- `MmoPlayablePrompt` (`functionSlug: guild-projects`) — templates
- `MmoPlayableSubmission` — `proofText: guild:{guildSlug}:{projectSlug}`
- `Guild` / `GuildMembership` — membership gate for submissions
- `MmoFieldLog`, `RewardGrant` — same pipeline as other expanded play

## MVP behavior

1. **Discovery page** — view templates; CTA to join a guild
2. **Guild projects page** — approved guild members submit contribution notes
3. Submissions → `PENDING` → Archivist feed (**Guild Projects**)
4. On approval → Field Log + reward hooks

Founders and `APPROVED` members may submit. No fake guild activity is seeded.

## Deferred

- Shared guild progress counters / multi-member aggregation UI
- Per-guild active project selection beyond template list

## Safety

Reward cooperation, not competition. No coercive recruitment or off-platform pressure.

## Related docs

- [FORUM_QUESTS.md](./FORUM_QUESTS.md)
- [FIELD_LOGS.md](./FIELD_LOGS.md)
- [REWARD_GRANTS.md](./REWARD_GRANTS.md)
