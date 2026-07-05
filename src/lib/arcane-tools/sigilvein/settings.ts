import type { SigilveinUserSettings, SigilveinCastMode, SigilveinShadowMode, SigilveinDisplayMode } from "@/lib/arcane-tools/sigilvein/types";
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
};

export function loadSigilveinSettings(): SigilveinUserSettings {
  if (typeof window === "undefined") return DEFAULT_SIGILVEIN_SETTINGS;
  try {
    const raw =
      localStorage.getItem(SIGILVEIN_SETTINGS_KEY) ??
      localStorage.getItem("sigilvein-settings-v1");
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
