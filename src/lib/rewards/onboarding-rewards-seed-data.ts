/** New Operative onboarding completion rewards — idempotent seed data. */
export const ONBOARDING_BADGES = [
  {
    slug: "new-operative",
    name: "New Operative",
    description: "Completed the New Operative guided path through First Descent, Dead Drops, Daily Signals, and Field Logs.",
  },
] as const;

export const ONBOARDING_TITLES = [
  {
    slug: "underwatch-initiate",
    title: "Underwatch Initiate",
    unlockCondition: "Complete the New Operative onboarding path.",
  },
] as const;

export const ONBOARDING_RELIC_FRAGMENTS = [
  {
    slug: "pomegranate-gate-fragment",
    name: "Pomegranate Gate Fragment",
    flavorText: "A relic trace from the first gate you passed through.",
  },
] as const;

export const ONBOARDING_AVATAR_UNLOCKS = [
  {
    slug: "new-operative-signal-pin",
    name: "New Operative Signal Pin",
    category: "accessories" as const,
    visualDescription: "Fictional Props & Tech Gear — small terminal pin with a steady safe-signal dot.",
  },
] as const;

export const ONBOARDING_REWARD_MAPPINGS = [
  {
    sourceType: "onboarding" as const,
    sourceSlug: "new-operative-path",
    rewardType: "badge" as const,
    rewardSlug: "new-operative",
  },
  {
    sourceType: "onboarding" as const,
    sourceSlug: "new-operative-path",
    rewardType: "title" as const,
    rewardSlug: "underwatch-initiate",
  },
  {
    sourceType: "onboarding" as const,
    sourceSlug: "new-operative-path",
    rewardType: "relic" as const,
    rewardSlug: "pomegranate-gate-fragment",
  },
  {
    sourceType: "onboarding" as const,
    sourceSlug: "new-operative-path",
    rewardType: "avatar_unlock" as const,
    rewardSlug: "new-operative-signal-pin",
  },
] as const;
