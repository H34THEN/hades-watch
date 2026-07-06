import type { SigilveinUserSettings, SigilveinCastMode, SigilveinShadowMode, SigilveinDisplayMode, SigilveinRuneCastSize } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_SETTINGS_KEY } from "@/lib/arcane-tools/sigilvein/types";

export const DEFAULT_SIGILVEIN_SETTINGS: SigilveinUserSettings = {
  defaultSpreadSlug: "single-glyph",
  defaultCastMode: "random",
  defaultShadowMode: "standard",
  defaultDisplayMode: "terminal",
  showCulturalNotes: true,
  showTransliteration: true,
  plainLanguageMode: false,
  cardAnimation: "subtle",
  safetyReminders: "always",
  runeImageTheme: "eva-theme",
  castingBackgroundSlug: "black-glass-terminal",
  customBackgroundUrl: "",
  customBackgroundDataUrl: "",
  dimBackground: true,
  scatterAnimation: true,
  forceGlyphFallback: false,
  runeCastSize: "medium",
  defaultDailySpreadSlug: "single-glyph",
  defaultLedgerView: "list",
  showDailyGlyphOnDashboard: true,
  enableCirceJournalEcho: true,
  replayScatterAnimation: true,
  exportIncludeNotes: true,
  exportIncludeTags: true,
  exportIncludeCulturalNotes: false,
  exportIncludeImageReferences: false,
};

const LEGACY_KEYS = ["sigilvein-settings-v4", "sigilvein-settings-v3", "sigilvein-settings-v2", "sigilvein-settings-v1"];

export function loadSigilveinSettings(): SigilveinUserSettings {
  if (typeof window === "undefined") return DEFAULT_SIGILVEIN_SETTINGS;
  try {
    let raw = localStorage.getItem(SIGILVEIN_SETTINGS_KEY);
    if (!raw) {
      for (const key of LEGACY_KEYS) {
        raw = localStorage.getItem(key);
        if (raw) break;
      }
    }
    if (!raw) return DEFAULT_SIGILVEIN_SETTINGS;
    return { ...DEFAULT_SIGILVEIN_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SIGILVEIN_SETTINGS;
  }
}

export function saveSigilveinSettings(settings: SigilveinUserSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SIGILVEIN_SETTINGS_KEY, JSON.stringify(settings));
}

export function castModeLabel(mode: SigilveinCastMode): string {
  const map: Record<SigilveinCastMode, string> = {
    random: "Random Cast",
    manual: "Manual Cast",
    daily_seeded: "Daily Seeded Cast",
  };
  return map[mode];
}

export function displayModeLabel(mode: SigilveinDisplayMode): string {
  const map: Record<SigilveinDisplayMode, string> = {
    terminal: "Terminal",
    shrine: "Shrine",
    dossier: "Dossier",
    plain: "Plain Language",
  };
  return map[mode];
}

export function shadowModeLabel(mode: SigilveinShadowMode): string {
  const map: Record<SigilveinShadowMode, string> = {
    off: "Off",
    gentle: "Gentle",
    standard: "Standard",
    "deep-shadow": "Deep Shadow",
  };
  return map[mode];
}

const RUNE_CAST_SIZE_PX: Record<SigilveinRuneCastSize, number> = {
  small: 72,
  medium: 96,
  large: 120,
  max: 144,
};

export function runeCastSizePx(size: SigilveinRuneCastSize): number {
  return RUNE_CAST_SIZE_PX[size];
}

export function runeCastSizeLabel(size: SigilveinRuneCastSize): string {
  const labels: Record<SigilveinRuneCastSize, string> = {
    small: "Small",
    medium: "Medium",
    large: "Large",
    max: "Max",
  };
  return labels[size];
}

/** Nearest PNG asset tier for cast surface display sizes */
export function runeCastAssetTier(px: number): 96 | 144 {
  return px >= 120 ? 144 : 96;
}
