# CIRCE Regulation Session Memory

Phase 5 adds private regulation session persistence with optional linkage back to body check-ins.

## Flow

1. User completes check-in → Reflection
2. **Regulate Now** routes to `/arcane-tools/circe/regulate?sourceEntryId=[entryId]`
3. User completes a regulation tool → private `CirceEntry` with `entryMode = REGULATION`
4. User lands on `/arcane-tools/circe/regulate/saved/[entryId]` with optional **Did this help?** follow-up

## Stored fields

| Field | Purpose |
|-------|---------|
| `regulationType` | Tool slug (`breathing`, `body-anchor`, `54321`, `sensory-reset`, `bilateral-tap`) |
| `regulationDurationSec` | Session length |
| `regulationCompleted` | Full vs partial session |
| `regulationSteps` / `regulationRounds` / `regulationPaceMs` | Tool-specific metadata |
| `sourceEntryId` | Optional link to originating check-in |
| `beforeIntensity` | Copied from source check-in when linked |
| `helpfulnessRating` | `yes`, `a_little`, `not_sure`, `not_today`, `skipped` |
| `helpfulnessNote` | Optional private note |

## Guardrails

- Helpfulness is optional; Skip is valid
- No success/failure framing for “Not today”
- No therapy, EMDR, or treatment claims
- Sessions remain private and user-scoped

## Code

- `src/lib/circe/regulation-sessions.ts` — labels, paths, types
- `src/lib/circe/actions.ts` — `createRegulationSession`, `updateRegulationHelpfulness`
- `src/app/arcane-tools/circe/regulate/saved/[entryId]/page.tsx` — completion HUD
