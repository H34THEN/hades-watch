# Daily Signals

Repeatable no-guilt check-ins for the Underwatch MMO layer.

## Route

- `/mmo/daily-signals`

## Models

- `MmoPlayFunction` slug `daily-signals`
- `MmoPlayablePrompt` — 14 seeded daily prompts
- `MmoPlayableSubmission` — player completions and pending review items
- `MmoFieldLog` — safe public/private summaries (no proof body)
- `RewardGrant` via `RewardMapping` source type `play_prompt`

## Seed

```bash
npm run db:seed:daily-signals
```

Idempotent. Data lives in `src/lib/mmo/expanded-play-seed-data.ts` (`DAILY_SIGNALS`).

## Completion behavior

| Action type | Behavior |
|-------------|----------|
| Read-only (`READ_SIGNAL`, `VISIT_*`, etc.) | Auto-completes; Field Log + rewards |
| `REST_SIGNAL` | Auto-completes; rest Field Log; **no reputation** (`noRepFarm`); may grant `quiet-regular` title |
| Text/reflection with `reviewRequired: false` | Auto-completes when body/url provided |
| `reviewRequired: true` | `PENDING` submission; private Field Log; Archivist review |

Cooldown: daily (calendar day). No streak punishment for missed days.

## Rewards (starter mappings)

- `daily-static-check-in` → `daily-signal-pin` avatar unlock
- `daily-archive-candle` → `archive-candle` badge
- `daily-cipher-tap` → `oracular-static-fragment` relic
- `daily-rest-signal` → `quiet-regular` title (no rep)

## Archivist

Pending Daily Signal submissions appear in `/admin/archivist` under **Daily Signals**. Private proof is never shown in the feed.

## Safety

- Fictional, lawful, non-targeting content only
- No private proof in public Field Logs
- Rest Signal must not farm reputation or shame missed days
