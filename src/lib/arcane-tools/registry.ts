import type { NavLinkItem } from "@/lib/navigation/config";

export type ArcaneToolStatus = "active" | "beta" | "coming_soon";

export interface ArcaneToolDefinition {
  id: string;
  title: string;
  href: string;
  navLabel?: string;
  hubLabel?: string;
  subtitle: string;
  description: string;
  cta: string;
  badge?: string;
  category?: string;
  status: ArcaneToolStatus;
  showInNav: boolean;
  showOnHub: boolean;
  navOrder: number;
  hubOrder: number;
  navDescription?: string;
  hubPanelVariant?: "magenta" | "default";
}

/** Hub entry — not a tool card, but the Arcane Tools index. */
export const ARCANE_TOOLS_HUB: Pick<ArcaneToolDefinition, "id" | "title" | "href" | "navOrder"> = {
  id: "arcane-tools-hub",
  title: "Arcane Tools Home",
  href: "/arcane-tools",
  navOrder: 0,
};

export const ARCANE_TOOLS: ArcaneToolDefinition[] = [
  {
    id: "circe",
    title: "CIRCE",
    href: "/arcane-tools/circe",
    hubLabel: "Companion",
    subtitle: "Private emotional telemetry, mood colors, body signals, pattern review, and regulation tools.",
    description:
      "Private emotional telemetry, mood colors, body signals, pattern review, and regulation tools.",
    cta: "Open CIRCE",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 10,
    hubOrder: 10,
    navDescription: "Private emotional telemetry companion",
    hubPanelVariant: "magenta",
  },
  {
    id: "sigilvein",
    title: "SIGILVEIN",
    href: "/arcane-tools/sigilvein",
    hubLabel: "Reflective Tool · Not Prophecy",
    subtitle: "Elder Futhark rune scanner, Daily Glyph, Signal Ledger, and private signal casting.",
    description:
      "Elder Futhark rune scanner, glyph archive, Daily Glyph, Signal Ledger, and private signal casting.",
    cta: "Open SIGILVEIN",
    status: "active",
    showInNav: true,
    showOnHub: false,
    navOrder: 20,
    hubOrder: 50,
    navDescription: "Rune scanner and reflective signal casting",
  },
  {
    id: "0rvcl3",
    title: "0RVCL3",
    href: "/arcane-tools/0rvcl3",
    hubLabel: "Oracle",
    subtitle: "A symbolic tarot terminal using a full 78-card Hades Watch deck for reflective readings.",
    description:
      "A symbolic tarot terminal using a full 78-card Hades Watch deck for reflective readings and journaling.",
    cta: "Open 0RVCL3",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 30,
    hubOrder: 20,
    navDescription: "78-card tarot terminal for reflective readings",
  },
  {
    id: "eidolon",
    title: "EID0LON",
    href: "/arcane-tools/eidolon",
    hubLabel: "Synthetic Intelligence · Local Core",
    subtitle: "Underwatch Synthetic Intelligence Terminal",
    description:
      "Access local Underwatch intelligence models, specialized agents, reusable skills, and mission, lore, asset, transmission, and Xenobiology creation templates.",
    cta: "Enter EID0LON",
    badge: "Synthetic Intelligence · Local Core",
    category: "intelligence / synthesis / archive",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 35,
    hubOrder: 35,
    navDescription: "Underwatch AI terminal — agents, templates, local models",
    hubPanelVariant: "magenta",
  },
  {
    id: "auxiliary-panzer",
    title: "AUXILIARY PANZER",
    href: "/arcane-tools/auxiliary-panzer",
    hubLabel: "Character / Dossier Tools",
    subtitle: "Cyberpunk-gothic tabletop character forge for building, randomizing, and exporting dossiers.",
    description:
      "A cyberpunk-gothic tabletop character forge for building, randomizing, saving, and exporting fantasy dossiers.",
    cta: "Open Build Console",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 40,
    hubOrder: 40,
    navDescription: "Tabletop character forge and dossier export",
  },
  {
    id: "gl1tch-lexicon",
    title: "GL1TCH LEXICON",
    href: "/arcane-tools/gl1tch-lexicon",
    hubLabel: "Language / Signal",
    subtitle: "Living archive of algospeak, leetspeak, and online speech drift.",
    description:
      "A living archive of algospeak, leetspeak, platform-coded language, and online speech drift.",
    cta: "Open Lexicon",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 50,
    hubOrder: 30,
    navDescription: "Algospeak and online speech drift glossary",
  },
  {
    id: "asclepian-atlas",
    title: "ASCLEPIAN ATLAS",
    href: "/arcane-tools/asclepian-atlas",
    hubLabel: "Body Tracking · Private",
    subtitle: "Full-body check-ins, sensation mapping, and private physical signal tracking.",
    description:
      "Map where your body is speaking. Mark sensations, pain, mobility, recovery, stress, medication changes, and physical patterns without turning them into a diagnosis.",
    cta: "Open the Atlas",
    badge: "Private · Body Map · Not Diagnosis",
    category: "body-tracking",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 60,
    hubOrder: 60,
    navDescription: "Private full-body check-ins and sensation mapping (not diagnosis)",
    hubPanelVariant: "magenta",
  },
  {
    id: "k0r34d3r",
    title: "K0R34D3R",
    href: "/arcane-tools/k0r34d3r",
    hubLabel: "Focus Tool · Reader Shelf",
    subtitle:
      "Focused reading engine for transmissions, fragments, field notes, PDFs, EPUBs, and article links.",
    description:
      "Paste a passage, upload a readable file, or load a public article link. K0R34D3R feeds the signal back one fragment at a time, at the speed you choose.",
    cta: "Open the Reader",
    badge: "Focus Tool · Reader Shelf · 5 Saved Signals",
    category: "archive / reading / focus / underwatch-terminal",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 65,
    hubOrder: 65,
    navDescription: "RSVP focused reading for lore, PDFs, EPUBs, and article links",
  },
  {
    id: "xenobiome-forge",
    title: "XENOBIOME FORGE",
    href: "/xenobiology",
    hubLabel: "Field Terminal · Private by Default",
    subtitle: "Underwatch Xenobiology Field Terminal",
    description:
      "Chart alien worlds, draft specimen dossiers, organize field journals, and prepare discoveries for the Xenobiology Compendium.",
    cta: "Open the Forge",
    badge: "Field Terminal · Private by Default",
    category: "xenobiology / field-science / archive",
    status: "active",
    showInNav: true,
    showOnHub: true,
    navOrder: 70,
    hubOrder: 70,
    navDescription: "Xenobiology field terminal — private records, Compendium prep",
  },
];

export const FUTURE_ARCANE_TOOLS: Pick<ArcaneToolDefinition, "id" | "title" | "subtitle">[] = [
  { id: "signal-reader", title: "Signal Reader", subtitle: "Coming later" },
  { id: "4r3s", title: "4R3S", subtitle: "Coming later" },
  { id: "device-sync", title: "Device Sync", subtitle: "Coming later" },
];

export function getArcaneToolById(id: string): ArcaneToolDefinition | undefined {
  return ARCANE_TOOLS.find((tool) => tool.id === id);
}

export function getArcaneToolsForNav(): NavLinkItem[] {
  const hubLink: NavLinkItem = {
    href: ARCANE_TOOLS_HUB.href,
    label: "Arcane Tools Hub",
    access: "approved",
  };

  const toolLinks: NavLinkItem[] = ARCANE_TOOLS.filter((tool) => tool.showInNav && tool.status === "active")
    .sort((a, b) => a.navOrder - b.navOrder)
    .map((tool) => ({
      href: tool.href,
      label: tool.navLabel ?? tool.title,
      access: "approved" as const,
      description: tool.navDescription ?? tool.subtitle,
    }));

  return [hubLink, ...toolLinks];
}

export function getArcaneToolsForHub(): ArcaneToolDefinition[] {
  return ARCANE_TOOLS.filter((tool) => tool.showOnHub && tool.status === "active").sort(
    (a, b) => a.hubOrder - b.hubOrder,
  );
}

export function getArcaneToolsForHomepage(): { title: string; copy: string; href: string }[] {
  return ARCANE_TOOLS.filter((tool) => tool.showInNav && tool.status === "active")
    .sort((a, b) => a.navOrder - b.navOrder)
    .map((tool) => ({
      title: tool.title,
      copy: tool.subtitle,
      href: tool.href,
    }));
}
