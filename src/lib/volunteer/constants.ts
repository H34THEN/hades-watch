import type {
  VolunteerListingCategory,
  VolunteerListingType,
  VolunteerLocationMode,
  VolunteerUrgencyLevel,
} from "@/generated/prisma/client";

export const VOLUNTEER_LISTING_CATEGORIES: Record<VolunteerListingCategory, string> = {
  DOCUMENTATION: "Documentation",
  ACCESSIBILITY: "Accessibility",
  DESIGN: "Design",
  ART_ASSETS: "Art / Assets",
  DEVELOPMENT: "Development",
  MODERATION_SUPPORT: "Moderation / Support",
  LORE_WORLDBUILDING: "Lore / Worldbuilding",
  COMMUNITY_WELCOME: "Community Welcome",
  TESTING_QA: "Testing / QA",
  TRANSLATION: "Translation",
  SELF_HOSTING_HELP: "Self-Hosting Help",
  MUTUAL_AID_EDUCATION: "Mutual Aid Education",
  EVENT_SUPPORT: "Event Support",
  PROFILE_THEME_HELP: "Profile / Theme Help",
};

export const VOLUNTEER_LISTING_TYPE_LABELS: Record<VolunteerListingType, string> = {
  OFFER: "Offer Work",
  REQUEST: "Request Assistance",
  OPPORTUNITY: "Volunteer Opportunity",
};

export const VOLUNTEER_LOCATION_LABELS: Record<VolunteerLocationMode, string> = {
  ONLINE: "Online",
  REMOTE: "Remote",
  LOCAL_UNSPECIFIED: "Local (unspecified)",
  HYBRID_UNSPECIFIED: "Hybrid (unspecified)",
};

export const VOLUNTEER_URGENCY_LABELS: Record<VolunteerUrgencyLevel, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  TIME_SENSITIVE: "Time-sensitive",
  ONGOING: "Ongoing",
};

export const VOLUNTEER_CRISIS_COPY =
  "Hades Watch is not an emergency service. If you are in immediate danger or need urgent medical help, contact local emergency services or a trusted local resource.";

export const VOLUNTEER_PRIVACY_COPY =
  "Keep coordination on Hades Watch until trust is established. Do not share phone numbers, addresses, legal names, emergency contacts, passwords, tokens, or private documents in listings.";

export const VOLUNTEER_BOARD_FILTERS = ["all", "offer", "request", "opportunity"] as const;
export type VolunteerBoardFilter = (typeof VOLUNTEER_BOARD_FILTERS)[number];
