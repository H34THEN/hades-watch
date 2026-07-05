# CIRCE What Helped Analytics

Private support analytics derived from regulation sessions and optional helpfulness responses.

## Panels

- Regulation sessions today / this week
- Most used support tool
- Linked support after check-in
- Helpfulness counts (when enough data)
- Support pattern cards on Patterns page

## Pattern examples

- `Breathing was used 3 times this week.`
- `Support saved after strong intensity once.`
- `A little / Not sure responses appeared in this range.`

All copy uses neutral observation language: **This is only an observation.**

## Code

- `src/lib/circe/support-patterns.ts` — `computeSupportPatterns`, `supportAnalyticsFromEntries`
- `src/lib/circe/analytics.ts` — home companion + analytics snapshot
- `src/components/circe/CirceAnalyticsDashboard.tsx`

## Guardrails

- No “this treatment works” language
- No recommendations or prescriptions
- Helpfulness is pattern data, not clinical outcome
