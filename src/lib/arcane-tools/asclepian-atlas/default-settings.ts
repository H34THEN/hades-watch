import type { AsclepianAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/types";

export const DEFAULT_ASCLEPIAN_ATLAS_SETTINGS: AsclepianAtlasSettings = {
  version: 1,
  lowStimulation: false,
  highContrast: false,
  markerShapeMode: "color_and_shape",
  bodyOutlineStyle: "standard",
  sensitiveTagsEnabled: false,
  circeEchoEnabled: false,
  exportExpandedMarkers: true,
};

export function mergeAtlasSettings(raw: unknown): AsclepianAtlasSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_ASCLEPIAN_ATLAS_SETTINGS };
  const o = raw as Partial<AsclepianAtlasSettings>;
  return {
    version: 1,
    lowStimulation: o.lowStimulation ?? false,
    highContrast: o.highContrast ?? false,
    markerShapeMode: o.markerShapeMode ?? "color_and_shape",
    bodyOutlineStyle: o.bodyOutlineStyle ?? "standard",
    sensitiveTagsEnabled: o.sensitiveTagsEnabled ?? false,
    circeEchoEnabled: o.circeEchoEnabled ?? false,
    exportExpandedMarkers: o.exportExpandedMarkers ?? true,
  };
}
