import type { CirceUserSettings } from "@/generated/prisma/client";

export type CirceDisplayMode =
  | "cards"
  | "timeline"
  | "compact"
  | "strands"
  | "calendar_dots"
  | "mood_blanket"
  | "signal_cards"
  | "journal";

export type CirceHudOutlineStyle =
  | "oracle"
  | "terminal"
  | "labyrinth"
  | "underworld"
  | "minimal"
  | "soft_glass";

export type CirceHudDensity = "minimal" | "balanced" | "dense";
export type CirceHudGlow = "off" | "soft" | "standard" | "high";
export type CirceStrandStyle = "beads" | "thread" | "bars" | "blanket" | "calendar_mini" | "list";
export type CirceColorBeadShape = "circle" | "hex" | "diamond" | "square" | "pill";
export type CirceEntryCardStyle = "signal_card" | "journal_page" | "hud_panel" | "codex_card" | "minimal";

export type CirceSpecterStyle =
  | "quiet_oracle"
  | "terminal_familiar"
  | "soft_watcher"
  | "underworld_companion"
  | "minimal_text";

export type CirceSpecterDisplay = "icon" | "glyph" | "companion_card" | "text_only";
export type CirceSpecterAnimation = "off" | "subtle" | "standard";
export type CirceSpecterFrequency = "minimal" | "balanced" | "frequent";

export type CirceBlanketMode =
  | "entry_cells"
  | "daily_first"
  | "daily_last"
  | "daily_dominant_family"
  | "daily_strongest_intensity";

export type ResolvedCirceDisplay = {
  lowStim: boolean;
  reducedMotion: boolean;
  hudOutline: CirceHudOutlineStyle;
  hudDensity: CirceHudDensity;
  hudGlow: CirceHudGlow;
  strandStyle: CirceStrandStyle;
  beadShape: CirceColorBeadShape;
  cardStyle: CirceEntryCardStyle;
  effectiveGlow: boolean;
};

export const DISPLAY_MODES: { id: CirceDisplayMode; label: string }[] = [
  { id: "cards", label: "Cards" },
  { id: "timeline", label: "Timeline" },
  { id: "compact", label: "Compact" },
  { id: "strands", label: "Strands" },
  { id: "calendar_dots", label: "Calendar Dots" },
  { id: "mood_blanket", label: "Mood Blanket" },
  { id: "signal_cards", label: "Signal Cards" },
  { id: "journal", label: "Journal" },
];

export const HUD_OUTLINE_OPTIONS: { id: CirceHudOutlineStyle; label: string }[] = [
  { id: "oracle", label: "Oracle" },
  { id: "terminal", label: "Terminal" },
  { id: "labyrinth", label: "Labyrinth" },
  { id: "underworld", label: "Underworld" },
  { id: "minimal", label: "Minimal" },
  { id: "soft_glass", label: "Soft Glass" },
];

export function resolveDisplaySettings(settings: CirceUserSettings): ResolvedCirceDisplay {
  const lowStim = settings.lowStimulationMode;
  const reducedMotion = settings.reducedMotion;
  const hudGlow = (lowStim ? "off" : (settings.hudGlow as CirceHudGlow) ?? "standard") as CirceHudGlow;

  return {
    lowStim,
    reducedMotion,
    hudOutline: (settings.hudOutlineStyle as CirceHudOutlineStyle) ?? "oracle",
    hudDensity: (settings.hudDensity as CirceHudDensity) ?? "balanced",
    hudGlow,
    strandStyle: lowStim
      ? "list"
      : ((settings.strandStyle as CirceStrandStyle) ?? "beads"),
    beadShape: (settings.colorBeadShape as CirceColorBeadShape) ?? "circle",
    cardStyle: (settings.entryCardStyle as CirceEntryCardStyle) ?? "signal_card",
    effectiveGlow: !lowStim && !reducedMotion && hudGlow !== "off",
  };
}

export function hudOutlineClass(style: CirceHudOutlineStyle): string {
  switch (style) {
    case "terminal":
      return "hudOutlineTerminal";
    case "labyrinth":
      return "hudOutlineLabyrinth";
    case "underworld":
      return "hudOutlineUnderworld";
    case "minimal":
      return "hudOutlineMinimal";
    case "soft_glass":
      return "hudOutlineSoftGlass";
    default:
      return "hudOutlineOracle";
  }
}

export function beadShapeClass(shape: CirceColorBeadShape): string {
  switch (shape) {
    case "hex":
      return "beadHex";
    case "diamond":
      return "beadDiamond";
    case "square":
      return "beadSquare";
    case "pill":
      return "beadPill";
    default:
      return "";
  }
}

export function specterSupportLine(
  style: CirceSpecterStyle,
  frequency: CirceSpecterFrequency,
): string | null {
  const lines: Record<CirceSpecterStyle, string[]> = {
    quiet_oracle: [
      "Start with the body.",
      "Quiet records are allowed.",
      "This is only an observation.",
    ],
    terminal_familiar: [
      "Signal logged privately.",
      "Your body has been heard.",
      "No need to decide what it means yet.",
    ],
    soft_watcher: [
      "I saved this with you.",
      "You can regulate now, review later, or go home.",
      "Only you decide what this color means.",
    ],
    underworld_companion: [
      "Private chronicle active.",
      "Quiet days are allowed.",
      "This is your private record.",
    ],
    minimal_text: ["Quiet records are allowed."],
  };
  const pool = lines[style] ?? lines.quiet_oracle;
  if (frequency === "minimal") return pool[0] ?? null;
  if (frequency === "frequent") return pool[Math.floor(Date.now() / 60000) % pool.length] ?? pool[0];
  return pool[Math.floor(Date.now() / 120000) % pool.length] ?? pool[0];
}
