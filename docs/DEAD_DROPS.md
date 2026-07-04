# Dead Drops

Hades Watch has two Dead Drop surfaces:

## Field Care Cache (`/dead-drops`)

Safe real-world-adjacent readiness prompts seeded as `MmoDeadDrop` records with `loopSlug: field-care-cache`.

See [REAL_WORLD_READINESS_DEAD_DROPS.md](./REAL_WORLD_READINESS_DEAD_DROPS.md).

### Completion pipeline

```
/dead-drops/[slug] → Mark Ready (read-only) OR submit → MmoDeadDropSubmission
  → field log + reward hook → revalidate /dead-drops, /profile/world
```

Seed: `npm run db:seed:dead-drops:real-world` (idempotent, no fake completions).

Category label for gear: **Fictional Props & Tech Gear** (not weapons).

## Text MMO Micro-Quest Cache (`/mmo/dead-drops`)

Playable Underwatch micro-quests tied to rooms and loops. Seeded via `npm run db:seed:text-mmo`.

## Legacy roleplay drops

The older `DeadDrop` model (codename/locationHint/message) remains for clearance-gated roleplay drops managed at `/admin/dead-drops`. The public `/dead-drops` route now uses Field Care Cache.
