/**
 * New Operative onboarding step definitions and constants.
 */
import { FIRST_DESCENT_PACK_ID } from "@/lib/missions/first-descent-pack";

export const ONBOARDING_ROUTE = "/mmo/onboarding";
export const ONBOARDING_FIRST_DESCENT_ROUTE = "/mmo/missions/first-descent";
export const ONBOARDING_FIRST_DESCENT_PACK = FIRST_DESCENT_PACK_ID;
export const ONBOARDING_RECOMMENDED_DEAD_DROP = "ice-watch-whistle-signal";
export const ONBOARDING_RECOMMENDED_FIRST_MISSION = "oracle-hygiene-check";

export const ONBOARDING_MANUAL_STEP_SLUGS = [
  "review-dossier",
  "profile-world",
  "field-log-viewed",
] as const;

export const ONBOARDING_CORE_STEP_SLUGS = [
  "review-dossier",
  "profile-world",
  "first-descent",
  "dead-drop",
  "daily-signal",
  "field-log",
  "reward-trace",
] as const;

export const ONBOARDING_COMPLETION_SOURCE = "new-operative-path";

export type OnboardingStepSlug =
  | "review-dossier"
  | "profile-world"
  | "first-descent"
  | "dead-drop"
  | "daily-signal"
  | "field-log"
  | "reward-trace"
  | "choose-path";

export type OnboardingStepStatus =
  | "complete"
  | "available"
  | "pending"
  | "needs_attention"
  | "optional";

export interface OnboardingStepDefinition {
  slug: OnboardingStepSlug;
  title: string;
  description: string;
  loreCopy: string;
  route: string;
  secondaryRoute?: string;
  secondaryLabel?: string;
  ctaLabel: string;
  sourceType: string;
  rewardPreview?: string;
  safetyNote?: string;
  optional?: boolean;
  countsTowardProgress: boolean;
}

export const ONBOARDING_STEPS: OnboardingStepDefinition[] = [
  {
    slug: "review-dossier",
    title: "Review Your Dossier",
    loreCopy:
      "Your Dossier is the operative card the Underwatch uses to remember your public signal, earned marks, and first traces.",
    description:
      "Open your Dossier to see your operative record. Edit only what you want public. Private by default.",
    route: "/profile/dossier",
    secondaryRoute: "/profile/dossier/history",
    secondaryLabel: "Dossier History",
    ctaLabel: "Open Dossier",
    sourceType: "onboarding_manual",
    countsTowardProgress: true,
  },
  {
    slug: "profile-world",
    title: "Light Your Profile World",
    loreCopy:
      "Your Profile World is the public relic chamber visitors see. It can start as a template and grow as you earn missions, relics, badges, and signal modules.",
    description:
      "Visit Relic Zone or Profile World preview. Publishing is optional — skip for now if you prefer.",
    route: "/profile/relic-zone",
    secondaryRoute: "/profile/world",
    secondaryLabel: "View Profile World",
    ctaLabel: "Open Relic Zone",
    sourceType: "onboarding_manual",
    optional: true,
    countsTowardProgress: true,
  },
  {
    slug: "first-descent",
    title: "Complete First Descent",
    loreCopy:
      "First Descent is your first field mission. Complete it to create a real Field Log and start your Mission Records.",
    description:
      "Start any First Descent Protocol mission. Pending review shows as pending — not complete.",
    route: ONBOARDING_FIRST_DESCENT_ROUTE,
    ctaLabel: "Start First Descent",
    sourceType: "mission",
    rewardPreview: "Mission badge, Field Log, reputation trace",
    countsTowardProgress: true,
  },
  {
    slug: "dead-drop",
    title: "Mark a Dead Drop Ready",
    loreCopy:
      "Dead Drops are small safe field-care tasks, lore prompts, and readiness checks. Start with Ice Watch Whistle Signal or another lawful care item.",
    description:
      "Mark one Dead Drop ready. No proof of private items required. Direct complete counts.",
    route: `/dead-drops/${ONBOARDING_RECOMMENDED_DEAD_DROP}`,
    secondaryRoute: "/dead-drops",
    secondaryLabel: "Browse Dead Drops",
    ctaLabel: "Open Ice Watch Whistle Signal",
    sourceType: "dead_drop",
    rewardPreview: "Ice Watch Signal badge, whistle charm (Fictional Props & Tech Gear)",
    safetyNote:
      "Dead Drops must remain lawful, nonviolent, privacy-aware, and non-confrontational. Never submit private contact details, addresses, or sensitive information.",
    countsTowardProgress: true,
  },
  {
    slug: "daily-signal",
    title: "Answer a Daily Signal",
    loreCopy:
      "Daily Signals are tiny no-guilt check-ins. You can read, answer, rest, or leave a safe trace without pressure.",
    description: "Complete any Daily Signal. Rest Signal counts — no reputation farming, no streak penalty.",
    route: "/mmo/daily-signals",
    ctaLabel: "Open Daily Signals",
    sourceType: "play_prompt",
    rewardPreview: "Community rep, badge progress, Field Log",
    countsTowardProgress: true,
  },
  {
    slug: "field-log",
    title: "Read Your Field Log",
    loreCopy:
      "Your Field Log is the Dead Index trace of what you completed, submitted, earned, or sent for review.",
    description:
      "Open Field Log once you have traces, or mark reviewed after reading your first entries.",
    route: "/mmo/field-log",
    ctaLabel: "Open Field Log",
    sourceType: "field_log",
    countsTowardProgress: true,
  },
  {
    slug: "reward-trace",
    title: "View Your First Reward Trace",
    loreCopy:
      "Rewards are identity marks: badges, titles, relic fragments, avatar unlock hooks, and reputation traces.",
    description:
      "Check Dossier History for granted rewards. Pending review rewards stay private until approved.",
    route: "/profile/dossier/history",
    secondaryRoute: "/profile/world",
    secondaryLabel: "View Profile World",
    ctaLabel: "Open Dossier History",
    sourceType: "reward",
    rewardPreview: "New Operative badge on path completion",
    countsTowardProgress: true,
  },
  {
    slug: "choose-path",
    title: "Choose Your Next Signal",
    loreCopy: "You have entered the Underwatch. Choose where to send your next signal.",
    description: "Pick your next loop — no rush, no shame, skip for now anytime.",
    route: "/mmo/play",
    ctaLabel: "Open Play Hub",
    sourceType: "guidance",
    optional: true,
    countsTowardProgress: false,
  },
];

export const ONBOARDING_NEXT_PATHS = [
  { title: "Daily Signals", route: "/mmo/daily-signals", copy: "Tiny no-guilt check-ins." },
  { title: "Weekly Faction Calls", route: "/mmo/faction-calls", copy: "Faction-specific safe contributions." },
  { title: "Dead Drops", route: "/dead-drops", copy: "Field-care tasks and readiness checks." },
  { title: "Public Works", route: "/community/public-works", copy: "Help repair and document the commons." },
  { title: "Forums", route: "/community/forums", copy: "Community threads and welcome relays." },
  { title: "Forum Quests", route: "/community/forums/quests", copy: "Turn forum participation into Field Logs and rewards." },
  { title: "Guild Projects", route: "/community/guilds/projects", copy: "Cooperative cell work templates and submissions." },
  { title: "Volunteer Board", route: "/community/volunteer", copy: "Offer skills and request assistance through privacy-aware signal threads." },
  { title: "Profile World", route: "/profile/world", copy: "Your public relic chamber." },
  { title: "Archive Hunts", route: "/archive/hunts", copy: "Curated archive trace prompts." },
  { title: "Field Log", route: "/mmo/field-log", copy: "Your operative trace index." },
] as const;

export function onboardingProgressMessage(percent: number): string {
  if (percent >= 100) return "New Operative path complete.";
  if (percent >= 75) return "Dead Index recognizes your signal.";
  if (percent >= 50) return "Operative path stabilizing.";
  if (percent >= 25) return "First traces detected.";
  return "No signal recorded yet.";
}
