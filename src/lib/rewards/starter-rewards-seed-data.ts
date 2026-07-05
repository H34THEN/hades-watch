/**
 * Starter reward definitions for Field Log + Reward Visibility pass.
 * Idempotent — safe to rerun. Does not seed fake completions.
 */
import type { AvatarUnlockCategory } from "@/generated/prisma/client";

export const STARTER_BADGES = [
  { slug: "first-descent", name: "First Descent", description: "Completed a First Descent Protocol mission." },
  { slug: "ice-watch-signal", name: "Ice Watch Signal", description: "Carried a lawful personal safety signal item." },
  { slug: "black-clinic-readiness", name: "Black Clinic Readiness", description: "Identified basic first aid preparedness." },
  { slug: "dead-drop-courier", name: "Dead Drop Courier", description: "Completed multiple field-care Dead Drops." },
  { slug: "field-operative", name: "Field Operative", description: "Established a field mission record." },
  { slug: "archive-candle", name: "Archive Candle", description: "Lit an archive readiness signal." },
  { slug: "forum-welcome-relay", name: "Forum Welcome Relay", description: "Warmed a beginner-friendly forum relay." },
  { slug: "public-works-first-step", name: "Public Works First Step", description: "Contributed to public works readiness." },
  { slug: "veil-call-scribe", name: "Veil Call Scribe", description: "Answered Asclepian Veil Weekly Faction Calls." },
  { slug: "relay-call-listener", name: "Relay Call Listener", description: "Answered Oracular Circuit Weekly Faction Calls." },
  { slug: "gate-call-runner", name: "Gate Call Runner", description: "Answered Myrmidon Grinders Weekly Faction Calls." },
  { slug: "foundry-call-hand", name: "Foundry Call Hand", description: "Answered Daedalus Foundry Weekly Faction Calls." },
  { slug: "rat-call-regular", name: "Rat Call Regular", description: "Answered Styx Rats Weekly Faction Calls." },
  { slug: "chthonic-signal-witness", name: "Chthonic Signal Witness", description: "Witnessed Chthonic Uprising faction calls." },
  { slug: "safety-lantern-scribe", name: "Safety Lantern Scribe", description: "Improved accessibility copy through Public Works." },
  { slug: "archive-maintainer", name: "Archive Maintainer", description: "Helped document the Underwatch commons." },
  { slug: "field-tester", name: "Field Tester", description: "Submitted helpful mobile QA notes." },
  { slug: "net-neighbor-scout", name: "Net Neighbor Scout", description: "Contributed a Net Neighbor lead through Public Works or forum quests." },
  { slug: "thread-tender", name: "Thread Tender", description: "Welcomed operatives through forum relay threads." },
  { slug: "echo-quoter", name: "Echo Quoter", description: "Quoted a forum signal constructively." },
  { slug: "echo-received", name: "Echo Received", description: "Received a constructive quote-reply echo." },
  { slug: "lore-questioner", name: "Lore Questioner", description: "Asked a clean lore question in the forum relay." },
  { slug: "beginner-lantern", name: "Beginner Lantern", description: "Answered a beginner question with care." },
  { slug: "forum-salon-regular", name: "Forum Salon Regular", description: "Participated in moderated weekly salon threads." },
  { slug: "shelf-keeper", name: "Shelf Keeper", description: "Contributed to a guild archive shelf project." },
  { slug: "print-wall-rat", name: "Print Wall Rat", description: "Helped build a rat-safe zine wall." },
  { slug: "safety-lantern-crew", name: "Safety Lantern Crew", description: "Completed a guild accessibility pass." },
  { slug: "salon-steward", name: "Salon Steward", description: "Hosted or supported a forum salon roundtable." },
  { slug: "static-circle", name: "Static Circle", description: "Contributed to a cipher circle puzzle garden." },
  { slug: "world-curator", name: "World Curator", description: "Curated Profile World showcases for a guild cell." },
  { slug: "lantern-scout", name: "Lantern Scout", description: "Built a Net Neighbor ring for a guild." },
  { slug: "repo-witness", name: "Repo Witness", description: "Compiled safe Ghost in Tech shelf summaries." },
  { slug: "broadcast-keeper", name: "Broadcast Keeper", description: "Proposed a Signal Player broadcast package." },
  { slug: "commons-host", name: "Commons Host", description: "Proposed a low-pressure seasonal commons event." },
] as const;

export const STARTER_TITLES = [
  { slug: "field-operative", title: "Field Operative", unlockCondition: "Complete field missions and Dead Drops." },
  { slug: "dead-drop-courier", title: "Dead Drop Courier", unlockCondition: "Mark multiple Dead Drops ready." },
  { slug: "signal-tender", title: "Signal Tender", unlockCondition: "Tune your Profile World broadcast." },
  { slug: "archive-witness", title: "Archive Witness", unlockCondition: "Complete archive-related missions." },
  { slug: "commons-builder", title: "Commons Builder", unlockCondition: "Support Underwatch civic action." },
  { slug: "black-clinic-attendant", title: "Black Clinic Attendant", unlockCondition: "Complete Black Clinic readiness work." },
  { slug: "quiet-regular", title: "Quiet Regular", unlockCondition: "Log rest-friendly Daily Signals without guilt." },
  { slug: "relay-tender", title: "Relay Tender", unlockCondition: "Receive constructive forum echo replies." },
  { slug: "echo-scribe", title: "Echo Scribe", unlockCondition: "Quote forum signals constructively." },
  { slug: "commons-greeter", title: "Commons Greeter", unlockCondition: "Welcome new operatives in forum threads." },
  { slug: "forum-lantern", title: "Forum Lantern", unlockCondition: "Participate in weekly salon threads." },
  { slug: "guild-steward", title: "Guild Steward", unlockCondition: "Lead cooperative guild project work." },
  { slug: "archive-shelf-hand", title: "Archive Shelf Hand", unlockCondition: "Complete a guild archive shelf project." },
  { slug: "zine-wall-rat", title: "Zine Wall Rat", unlockCondition: "Contribute to a guild zine wall." },
  { slug: "cipher-circle-keeper", title: "Cipher Circle Keeper", unlockCondition: "Steward a guild cipher circle." },
  { slug: "commons-host", title: "Commons Host", unlockCondition: "Host a seasonal commons guild event." },
] as const;

export const STARTER_RELIC_FRAGMENTS = [
  { slug: "dead-drop-cache-fragment", name: "Dead Drop Cache Fragment", flavorText: "Relic fragment from a field-care cache." },
  { slug: "oracular-static-fragment", name: "Oracular Static Fragment", flavorText: "Cipher static preserved in wax." },
  { slug: "black-clinic-care-fragment", name: "Black Clinic Care Fragment", flavorText: "Care-readiness relic trace." },
  { slug: "archive-shelf-fragment", name: "Archive Shelf Fragment", flavorText: "Shelf dust from the Dead Index." },
  { slug: "gatehouse-route-fragment", name: "Gatehouse Route Fragment", flavorText: "Route witness relic trace." },
] as const;

export const STARTER_AVATAR_UNLOCKS: Array<{
  slug: string;
  name: string;
  category: AvatarUnlockCategory;
  visualDescription: string;
}> = [
  { slug: "whistle-signal-charm", name: "Whistle Signal Charm", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — safety signal charm." },
  { slug: "veil-first-aid-patch", name: "Veil First Aid Patch", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — readiness patch." },
  { slug: "hydration-cache-sticker", name: "Hydration Cache Sticker", category: "accessories", visualDescription: "Hydration readiness sticker." },
  { slug: "pocket-contact-card", name: "Pocket Contact Card", category: "fictional_props", visualDescription: "Private emergency card — do not upload." },
  { slug: "quiet-signal-earplugs", name: "Quiet Signal Earplugs", category: "accessories", visualDescription: "Sensory comfort readiness item." },
  { slug: "relay-battery-charm", name: "Relay Battery Charm", category: "tech_gear", visualDescription: "Power bank readiness charm." },
  { slug: "field-note-notebook", name: "Field Note Notebook", category: "fictional_props", visualDescription: "Notebook and pen readiness item." },
  { slug: "route-witness-thread", name: "Route Witness Thread", category: "accessories", visualDescription: "Accessibility route witness thread." },
  { slug: "daily-signal-pin", name: "Daily Signal Pin", category: "accessories", visualDescription: "Fictional Props & Tech Gear — pomegranate terminal pin with a blinking safe-signal dot." },
  { slug: "oracular-hint-token", name: "Oracular Hint Token", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — cipher relay hint token." },
  { slug: "black-clinic-quiet-patch", name: "Black Clinic Quiet Patch", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — rest-friendly care patch." },
  { slug: "forum-echo-charm", name: "Forum Echo Charm", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — quote-reply echo charm." },
  { slug: "thread-lantern-pin", name: "Thread Lantern Pin", category: "accessories", visualDescription: "Fictional Props & Tech Gear — forum thread lantern pin." },
  { slug: "old-web-reply-sticker", name: "Old-Web Reply Sticker", category: "accessories", visualDescription: "Old-web creative reply sticker for forum relays." },
  { slug: "net-neighbor-scout-button", name: "Net Neighbor Scout Button", category: "accessories", visualDescription: "Net Neighbor ring scout button for guild projects." },
  { slug: "guild-project-satchel", name: "Guild Project Satchel", category: "fictional_props", visualDescription: "Fictional Props & Tech Gear — cooperative cell work satchel." },
  { slug: "guild-banner-strip", name: "Guild Banner Strip", category: "faction_flair", visualDescription: "Guild banner strip for cooperative project recognition." },
  { slug: "archive-shelf-tab", name: "Archive Shelf Tab", category: "accessories", visualDescription: "Archive shelf tab for guild shelf projects." },
  { slug: "rat-nest-sticker-sheet", name: "Rat Nest Sticker Sheet", category: "accessories", visualDescription: "Rat-safe zine wall sticker sheet." },
  { slug: "signal-wave-banner", name: "Signal Wave Banner", category: "backgrounds", visualDescription: "Signal Player broadcast wave banner." },
  { slug: "gallery-gate-ribbon", name: "Gallery Gate Ribbon", category: "accessories", visualDescription: "Profile World gallery gate ribbon." },
];

export const STARTER_REWARD_MAPPINGS = [
  { sourceType: "dead_drop" as const, sourceSlug: "ice-watch-whistle-signal", rewardType: "badge" as const, rewardSlug: "ice-watch-signal" },
  { sourceType: "dead_drop" as const, sourceSlug: "ice-watch-whistle-signal", rewardType: "avatar_unlock" as const, rewardSlug: "whistle-signal-charm" },
  { sourceType: "dead_drop" as const, sourceSlug: "black-clinic-pocket-first-aid", rewardType: "badge" as const, rewardSlug: "black-clinic-readiness" },
  { sourceType: "dead_drop" as const, sourceSlug: "black-clinic-pocket-first-aid", rewardType: "avatar_unlock" as const, rewardSlug: "veil-first-aid-patch" },
  { sourceType: "dead_drop" as const, sourceSlug: "black-clinic-pocket-first-aid", rewardType: "relic" as const, rewardSlug: "black-clinic-care-fragment" },
  { sourceType: "dead_drop" as const, sourceSlug: "hydration-cache", rewardType: "avatar_unlock" as const, rewardSlug: "hydration-cache-sticker" },
  { sourceType: "dead_drop" as const, sourceSlug: "emergency-contact-card", rewardType: "avatar_unlock" as const, rewardSlug: "pocket-contact-card" },
  { sourceType: "dead_drop" as const, sourceSlug: "earplug-packet", rewardType: "avatar_unlock" as const, rewardSlug: "quiet-signal-earplugs" },
  { sourceType: "dead_drop" as const, sourceSlug: "power-bank-check", rewardType: "avatar_unlock" as const, rewardSlug: "relay-battery-charm" },
  { sourceType: "dead_drop" as const, sourceSlug: "notebook-and-pen", rewardType: "avatar_unlock" as const, rewardSlug: "field-note-notebook" },
  {
    sourceType: "dead_drop" as const,
    sourceSlug: "accessibility-route-check",
    rewardType: "avatar_unlock" as const,
    rewardSlug: "route-witness-thread",
    reviewRequired: true,
  },
  { sourceType: "mission" as const, sourceSlug: "black-clinic-readiness", rewardType: "badge" as const, rewardSlug: "black-clinic-readiness" },
  { sourceType: "mission" as const, sourceSlug: "black-clinic-readiness", rewardType: "title" as const, rewardSlug: "black-clinic-attendant" },
  { sourceType: "mission" as const, sourceSlug: "black-clinic-readiness", rewardType: "relic" as const, rewardSlug: "black-clinic-care-fragment" },
  { sourceType: "mission" as const, sourceSlug: "forum-welcome-relay", rewardType: "badge" as const, rewardSlug: "forum-welcome-relay" },
  { sourceType: "mission" as const, sourceSlug: "public-works-first-step", rewardType: "badge" as const, rewardSlug: "public-works-first-step" },
  { sourceType: "mission" as const, sourceSlug: "gatewatch-readiness-map", rewardType: "relic" as const, rewardSlug: "gatehouse-route-fragment" },
  { sourceType: "mission" as const, sourceSlug: "archive-candle", rewardType: "badge" as const, rewardSlug: "archive-candle" },
  { sourceType: "mission" as const, sourceSlug: "archive-candle", rewardType: "relic" as const, rewardSlug: "archive-shelf-fragment" },
] as const;
