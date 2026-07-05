# New Operative Onboarding

Guided first-run path that teaches new operatives how to play Hades Watch as a coherent text MMO.

## Routes

| Route | Purpose |
| --- | --- |
| `/mmo/onboarding` | Main questline UI |
| `/mmo/new-operative` | Alias redirect → `/mmo/onboarding` |
| `/mmo/missions/first-descent` | First Descent pack gateway (onboarding step 3) |

## Models

### OnboardingProgress

Manual progress for onboarding-only steps (no fake gameplay completions):

- `review-dossier` — Mark reviewed
- `profile-world` — Mark visited / Skip for now
- `field-log-viewed` — Mark reviewed (when no Field Log entries yet)

Statuses: `AVAILABLE`, `COMPLETE`, `SKIPPED`, `PENDING`, `NEEDS_ATTENTION`

### Real record detection

| Step | Source |
| --- | --- |
| First Descent | `MissionParticipation` completed for `first-descent-protocols` pack |
| Dead Drop | `MmoDeadDropSubmission` APPROVED or AUTO_COMPLETED |
| Daily Signal | `MmoPlayableSubmission` for `daily-signals` function |
| Field Log | `MmoFieldLog` count > 0 or manual mark |
| Reward trace | `RewardGrant` GRANTED |
| Profile World | Relic/theme config exists or manual mark |

Pending mission/dead-drop/daily submissions show **Pending**, not Complete.

## Completion reward

When core gameplay steps complete (First Descent + Dead Drop + Daily Signal + Field Log exists):

- `processSourceRewards` with `sourceType: onboarding`, `sourceSlug: new-operative-path`
- Badge: **New Operative**
- Title: **Underwatch Initiate**
- Relic: **Pomegranate Gate Fragment**
- Avatar: **New Operative Signal Pin** (Fictional Props & Tech Gear)

Seed: `npm run db:seed:onboarding-rewards`

## Hub integration

- `/mmo` — New Operative Path card with progress
- `/mmo/play` — Same card
- `/dashboard` — Card shown until path complete

## Safety

- No private data required
- No public profile publishing required
- Skip for now on Profile World step
- Rest Signal counts for Daily Signal step without rep farming
- Emergency Contact Card: keep offline, never upload private contacts

## Files

- `src/lib/mmo/onboarding-steps.ts` — Step definitions
- `src/lib/mmo/onboarding-progress.ts` — Progress queries + reward grant
- `src/lib/actions/onboarding.ts` — Mark reviewed/visited actions
- `src/components/mmo/OnboardingStepCard.tsx` — Step UI
- `src/components/mmo/OnboardingHubCard.tsx` — Hub card

See also: [MMO_ONBOARDING.md](./MMO_ONBOARDING.md)
