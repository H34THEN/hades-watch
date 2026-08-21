import type { RoleName } from "@/generated/prisma/client";
import { getHighestRole } from "@/lib/auth/roles";

export type HomepageModuleId =
  | "commandHero"
  | "mmoStatus"
  | "onboarding"
  | "modConsole"
  | "adminConsole"
  | "ownerConsole"
  | "dailySignal"
  | "nextActions"
  | "fieldLedger"
  | "upcomingEvents"
  | "dossierZone"
  | "arcaneTools"
  | "communityActivity"
  | "factionSignal"
  | "marksEarned"
  | "signalFeed"
  | "latestTransmission"
  | "keepWatch"
  | "diceTable"
  | "asclepianAtlas";

export type HomepageModuleDef = {
  id: HomepageModuleId;
  label: string;
  description: string;
  /** User cannot hide this module */
  locked?: boolean;
  /** Requires staff role; hidden from normal users entirely */
  staffOnly?: "moderator" | "admin" | "owner";
};

export const HOMEPAGE_MODULES: HomepageModuleDef[] = [
  {
    id: "commandHero",
    label: "Command greeting",
    description: "Callsign welcome, faction meta, and primary hero actions.",
    locked: true,
  },
  {
    id: "mmoStatus",
    label: "Field ops status strip",
    description: "Quick MMO hub status across missions, badges, and cells.",
  },
  {
    id: "onboarding",
    label: "New operative onboarding",
    description: "Onboarding checklist for members still completing first steps.",
  },
  {
    id: "modConsole",
    label: "Moderation console",
    description: "Open moderation reports and steward queue shortcuts.",
    staffOnly: "moderator",
  },
  {
    id: "adminConsole",
    label: "Admin console",
    description: "Steward shortcuts for users, events, and transmissions.",
    staffOnly: "admin",
  },
  {
    id: "ownerConsole",
    label: "Archivist command",
    description: "Owner-only Chthonic command and invite management.",
    staffOnly: "owner",
  },
  {
    id: "dailySignal",
    label: "Daily arcane signal",
    description: "Rotating underworld signal for today.",
  },
  {
    id: "nextActions",
    label: "Next best actions",
    description: "Personalized suggestions based on your field ledger.",
  },
  {
    id: "fieldLedger",
    label: "Active missions",
    description: "Current mission progress and mission board link.",
  },
  {
    id: "upcomingEvents",
    label: "Upcoming events",
    description: "Scheduled gatherings and calendar link.",
  },
  {
    id: "dossierZone",
    label: "Dossier and relic zone",
    description: "Dossier, avatar, profile world, and badge shortcuts.",
  },
  {
    id: "arcaneTools",
    label: "Arcane tools",
    description: "Shortcuts to CIRCE, SIGILVEIN, 0RVCL3, Xenobiome Forge, and other tools.",
  },
  {
    id: "communityActivity",
    label: "Underwatch activity",
    description: "Public-safe community signal feed.",
  },
  {
    id: "factionSignal",
    label: "Faction signal",
    description: "Primary cell status and faction link.",
  },
  {
    id: "marksEarned",
    label: "Marks earned",
    description: "Badge count snapshot and badge case link.",
  },
  {
    id: "signalFeed",
    label: "Archive and cipher feed",
    description: "Archive, ciphers, transmissions, and public lore links.",
  },
  {
    id: "latestTransmission",
    label: "Latest transmission",
    description: "Most recent broadcast preview.",
  },
  {
    id: "keepWatch",
    label: "Keep the watch burning",
    description: "Volunteer, community builder, and support pathways.",
  },
  {
    id: "asclepianAtlas",
    label: "Asclepian Atlas",
    description: "Private body check-in status and shortcuts — no sensitive marker details.",
  },
];

export type HomepageLayoutContext = {
  roles: RoleName[];
  isModerator: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  onboardingComplete: boolean;
  hasCommunitySignals: boolean;
  hasTransmissions: boolean;
};

function roleCanAccessModule(
  moduleDef: HomepageModuleDef,
  ctx: HomepageLayoutContext,
): boolean {
  if (!moduleDef.staffOnly) return true;
  if (moduleDef.staffOnly === "owner") return ctx.isOwner;
  if (moduleDef.staffOnly === "admin") return ctx.isAdmin;
  return ctx.isModerator;
}

/** Modules the user may see in customize UI and on the dashboard */
export function accessibleHomepageModules(ctx: HomepageLayoutContext): HomepageModuleDef[] {
  return HOMEPAGE_MODULES.filter((moduleDef) => {
    if (!roleCanAccessModule(moduleDef, ctx)) return false;
    if (moduleDef.id === "onboarding" && ctx.onboardingComplete) return false;
    if (moduleDef.id === "communityActivity" && !ctx.hasCommunitySignals) return false;
    if (moduleDef.id === "latestTransmission" && !ctx.hasTransmissions) return false;
    return true;
  });
}

function defaultEnabledForRole(highestRole: RoleName): Set<HomepageModuleId> {
  const base: HomepageModuleId[] = [
    "commandHero",
    "mmoStatus",
    "dailySignal",
    "nextActions",
    "fieldLedger",
    "dossierZone",
    "arcaneTools",
    "factionSignal",
    "keepWatch",
  ];

  const recruit: HomepageModuleId[] = [
    ...base,
    "onboarding",
    "upcomingEvents",
    "marksEarned",
    "signalFeed",
  ];

  const operative: HomepageModuleId[] = [
    ...recruit,
    "diceTable",
    "asclepianAtlas",
    "communityActivity",
    "latestTransmission",
  ];

  const expert: HomepageModuleId[] = operative;

  const staff: HomepageModuleId[] = [
    ...expert,
    "modConsole",
    "adminConsole",
    "ownerConsole",
  ];

  const byTier: Record<string, HomepageModuleId[]> = {
    Guest: recruit,
    Recruit: recruit,
    Member: recruit,
    Gamer: operative,
    Operative: operative,
    Expert: expert,
    Moderator: staff,
    Admin: staff,
    Owner: staff,
  };

  return new Set(byTier[highestRole] ?? operative);
}

export function defaultHomepageModuleState(ctx: HomepageLayoutContext): Record<HomepageModuleId, boolean> {
  const highest = getHighestRole(ctx.roles);
  const enabled = defaultEnabledForRole(highest);
  const state = {} as Record<HomepageModuleId, boolean>;

  for (const moduleDef of HOMEPAGE_MODULES) {
    if (!roleCanAccessModule(moduleDef, ctx)) {
      state[moduleDef.id] = false;
      continue;
    }
    if (moduleDef.id === "onboarding") {
      state[moduleDef.id] = !ctx.onboardingComplete;
      continue;
    }
    if (moduleDef.id === "communityActivity") {
      state[moduleDef.id] = ctx.hasCommunitySignals && enabled.has(moduleDef.id);
      continue;
    }
    if (moduleDef.id === "latestTransmission") {
      state[moduleDef.id] = ctx.hasTransmissions && enabled.has(moduleDef.id);
      continue;
    }
    state[moduleDef.id] = moduleDef.locked ? true : enabled.has(moduleDef.id);
  }

  return state;
}

export function mergeHomepageModuleState(
  defaults: Record<HomepageModuleId, boolean>,
  saved: Partial<Record<HomepageModuleId, boolean>> | null,
  ctx: HomepageLayoutContext,
): Record<HomepageModuleId, boolean> {
  const merged = { ...defaults };
  if (!saved) return merged;

  for (const moduleDef of HOMEPAGE_MODULES) {
    if (moduleDef.locked) {
      merged[moduleDef.id] = true;
      continue;
    }
    if (!roleCanAccessModule(moduleDef, ctx)) {
      merged[moduleDef.id] = false;
      continue;
    }
    if (saved[moduleDef.id] !== undefined) {
      merged[moduleDef.id] = saved[moduleDef.id]!;
    }
  }

  return merged;
}

export function isHomepageModuleVisible(
  id: HomepageModuleId,
  state: Record<HomepageModuleId, boolean>,
): boolean {
  return state[id] ?? false;
}
