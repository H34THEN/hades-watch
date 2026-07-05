import type { Orvcl3UserSettings } from "@/lib/arcane-tools/0rvcl3-types";
import { ORVCL3_SETTINGS_KEY } from "@/lib/arcane-tools/0rvcl3-types";

export const DEFAULT_ORVCL3_SETTINGS: Orvcl3UserSettings = {
  reversalDefault: "optional",
  renderMode: "terminal",
  saveByDefault: false,
  cardAnimation: "subtle",
  safetyReminder: "always",
};

export function loadOrvcl3Settings(): Orvcl3UserSettings {
  if (typeof window === "undefined") return DEFAULT_ORVCL3_SETTINGS;
  try {
    const raw = localStorage.getItem(ORVCL3_SETTINGS_KEY);
    if (!raw) return DEFAULT_ORVCL3_SETTINGS;
    return { ...DEFAULT_ORVCL3_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_ORVCL3_SETTINGS;
  }
}

export function saveOrvcl3Settings(settings: Orvcl3UserSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ORVCL3_SETTINGS_KEY, JSON.stringify(settings));
}
