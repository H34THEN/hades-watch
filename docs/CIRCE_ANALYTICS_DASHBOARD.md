# CIRCE Analytics Dashboard

Private HUD console for body, tone, color, and regulation patterns.

## Route

`/arcane-tools/circe/analytics`

Linked from CIRCE Home. Subtitle: “Body, tone, color, and regulation patterns. This is only an observation.”

## Snapshot

Built by `buildAnalyticsSnapshot()` in `src/lib/circe/analytics.ts`, loaded via `getCirceAnalyticsSnapshot(userId)`.

### Metrics

- Entries today / this week
- Regulation sessions today / week
- Strong intensity count (≥ 8 this week)
- Most frequent body area (week)
- Most frequent emotion L1 family (week)
- Most frequent color family (week)

### Previews

- Recent color strand (last colored entries, week)
- Body map mini preview (top area bar)
- Companion observation lines (non-diagnostic)

## Daily Companion (Home)

CIRCE Home (`/arcane-tools/circe`) uses the same analytics snapshot for:

- Time-of-day greeting (morning / afternoon / evening / night)
- Entries today + “Your body has been heard.”
- “Quiet records are allowed.” when no entry today
- Top body area observation (week, when enough data)
- Recent color strand preview + link to strands
- Regulation usage today

## Components

- `CirceAnalyticsDashboard` — full analytics page
- `CirceMetricCard` — HUD metric tiles
- `CirceMiniGraph` — horizontal bar micrographs (no external chart library)

## Guardrails

- User-scoped only
- No predictive or diagnostic language
- No streak pressure
- Low-stimulation: no glow on metric cards; simple bars

## Related polish

Review, Patterns, and Body Map pages include strand links and mini-graph enhancements that reuse the same helpers.

See also: [CIRCE_PATTERN_LOGIC.md](./CIRCE_PATTERN_LOGIC.md), [CIRCE_BODY_MAP.md](./CIRCE_BODY_MAP.md)
