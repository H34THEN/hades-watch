import type { MmoHubContext } from "@/lib/mmo/hub-types";

export type HomepageNextAction = {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
};

export function buildNextActions(input: {
  context: MmoHubContext;
  hasProfileWorld: boolean;
  unreadTransmissionCount: number;
  hasUpcomingEvent: boolean;
  isPending: boolean;
}): HomepageNextAction[] {
  const { context, hasProfileWorld, unreadTransmissionCount, hasUpcomingEvent, isPending } = input;
  const actions: HomepageNextAction[] = [];

  if (isPending) {
    actions.push({
      id: "pending",
      title: "Check approval status",
      description: "Your signal is pending verification. Review clearance while the gate answers.",
      href: "/pending-approval",
      cta: "Check Status",
    });
    actions.push({
      id: "archive-pending",
      title: "Review public lore",
      description: "Prepare your callsign and read safe archive fragments while you wait.",
      href: "/archive",
      cta: "Read Archive",
    });
    return actions.slice(0, 4);
  }

  if (!context.character) {
    actions.push({
      id: "callsign",
      title: "Choose your callsign",
      description: "Forge your operative dossier before the Underwatch assigns field orders.",
      href: "/mmo/character",
      cta: "Create Character",
    });
  }

  if (context.character && !context.hasAvatar) {
    actions.push({
      id: "avatar",
      title: "Forge your first silhouette",
      description: "Build your underworld avatar with modular layers and relics.",
      href: "/profile/avatar",
      cta: "Open Avatar Builder",
    });
  }

  if (context.character && !context.character.factionName) {
    actions.push({
      id: "faction",
      title: "Review the Five Cells",
      description: "No primary cell selected. The five gates remain open.",
      href: "/mmo/factions",
      cta: "View Factions",
    });
  }

  if (context.activeMissionCount > 0) {
    actions.push({
      id: "mission",
      title: "Continue active mission",
      description: `${context.activeMissionCount} field order${context.activeMissionCount !== 1 ? "s" : ""} await your signal.`,
      href: "/mmo/missions",
      cta: "View Missions",
    });
  } else if (context.badgeCount === 0) {
    actions.push({
      id: "first-badge",
      title: "Complete your first field action",
      description: "No marks yet. Every first signal leaves a scar of light.",
      href: "/mmo/missions",
      cta: "Field Ledger",
    });
  }

  if (!hasProfileWorld && context.character) {
    actions.push({
      id: "profile-world",
      title: "Start your profile world",
      description: "Your profile world is still a sealed chamber. Open the door and leave a trace.",
      href: `/profile/world/${encodeURIComponent(context.character.callsign)}`,
      cta: "Open Profile World",
    });
  }

  if (unreadTransmissionCount > 0) {
    actions.push({
      id: "transmission",
      title: "Read latest transmission",
      description: "The Dead Index has new echoes waiting in the broadcast queue.",
      href: "/dashboard/transmissions",
      cta: "Read Transmissions",
    });
  }

  if (hasUpcomingEvent) {
    actions.push({
      id: "event",
      title: "Review upcoming event",
      description: "The next bell has been marked on the river wall.",
      href: "/events",
      cta: "View Calendar",
    });
  }

  if (actions.length === 0) {
    actions.push({
      id: "field-ops",
      title: "Continue Field Ops",
      description: "Your signals, missions, relics, and field ledger converge in the MMO hub.",
      href: "/mmo",
      cta: "Open Field Ops",
    });
  }

  return actions.slice(0, 4);
}
