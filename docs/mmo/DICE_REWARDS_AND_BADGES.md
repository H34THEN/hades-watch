# Dice Rewards and Badges

Reuses existing `Badge`, `UserBadge`, `MmoLoot`, and `MmoLootGrant` models — no parallel inventory system.

## Seed

`npm run db:seed:dice` — idempotent upserts.

## Badge slugs (prefix `dice-`)

First play: `dice-first-throw`, `dice-learned-the-bones`, `dice-first-gold`

Fates: `dice-first-thread-cast`, `dice-fate-touched`, `dice-knotbreaker`, `dice-triple-fate`, `dice-thread-cutter`, `dice-measured-hand`

Cerberus: `dice-gate-toucher`, `dice-three-heads-bow`, `dice-barkproof`, `dice-good-dog-bad-odds`, `dice-third-head-blinked`

Daily: `dice-first-daily-thread`, `dice-seven-threads-returned`, `dice-gentle-return`, `dice-no-streak-shame`

Badges use `profileDisplayCategory: "dice"` for badge case filtering.

## Loot slugs

`threadbare-coin`, `gate-scratched-dice`, `red-thread-knot`, `wet-obol`, `bowl-of-underworld-kibble`, `atropos-unused-shear`, `lantern-on-the-water`, `three-headed-coin`, `omen-glass-shard`, `bone-dice-no-prediction`

Type: `relic`. Source loop: `dice-against-the-fates`. Text-only assets for MVP.

## Grant hooks

`src/lib/mmo/dice/rewards.ts` — `processDiceBadgeUnlocks`, `maybeGrantDiceLoot`

Admin grants via `/admin/rewards` (badge, loot, edicts grant types).
