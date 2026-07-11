import type { AsclepianBodyOrientation } from "@/lib/arcane-tools/asclepian-atlas/types";

export type BodyRegionDef = {
  id: string;
  label: string;
  parentRegion?: string;
  supportedOrientations: AsclepianBodyOrientation[];
  zoomAvailable: boolean;
  accessibilityLabel: string;
};

export const ASCLEPIAN_BODY_REGIONS: BodyRegionDef[] = [
  { id: "whole_body", label: "Whole body", supportedOrientations: ["front", "back", "left", "right"], zoomAvailable: false, accessibilityLabel: "Whole body general area" },
  { id: "head", label: "Head", supportedOrientations: ["front", "back", "left", "right", "zoom"], zoomAvailable: true, accessibilityLabel: "Head" },
  { id: "face", label: "Face", parentRegion: "head", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Face" },
  { id: "eyes", label: "Eyes", parentRegion: "head", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Eyes" },
  { id: "ears", label: "Ears", parentRegion: "head", supportedOrientations: ["front", "back", "left", "right", "zoom"], zoomAvailable: true, accessibilityLabel: "Ears" },
  { id: "jaw", label: "Jaw", parentRegion: "head", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Jaw" },
  { id: "neck", label: "Neck", supportedOrientations: ["front", "back", "left", "right"], zoomAvailable: true, accessibilityLabel: "Neck" },
  { id: "shoulders", label: "Shoulders", supportedOrientations: ["front", "back", "left", "right"], zoomAvailable: true, accessibilityLabel: "Shoulders" },
  { id: "chest", label: "Chest", supportedOrientations: ["front"], zoomAvailable: true, accessibilityLabel: "Chest" },
  { id: "upper_back", label: "Upper back", supportedOrientations: ["back"], zoomAvailable: true, accessibilityLabel: "Upper back" },
  { id: "lower_back", label: "Lower back", supportedOrientations: ["back"], zoomAvailable: true, accessibilityLabel: "Lower back" },
  { id: "spine", label: "Spine", supportedOrientations: ["back", "zoom"], zoomAvailable: true, accessibilityLabel: "Spine" },
  { id: "abdomen", label: "Abdomen", supportedOrientations: ["front"], zoomAvailable: true, accessibilityLabel: "Abdomen" },
  { id: "pelvis_hips", label: "Pelvis / hips", supportedOrientations: ["front", "back"], zoomAvailable: true, accessibilityLabel: "Pelvis and hips" },
  { id: "left_arm", label: "Left arm", supportedOrientations: ["front", "back", "left"], zoomAvailable: true, accessibilityLabel: "Left arm" },
  { id: "right_arm", label: "Right arm", supportedOrientations: ["front", "back", "right"], zoomAvailable: true, accessibilityLabel: "Right arm" },
  { id: "left_hand", label: "Left hand", parentRegion: "left_arm", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Left hand" },
  { id: "right_hand", label: "Right hand", parentRegion: "right_arm", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Right hand" },
  { id: "fingers", label: "Fingers", supportedOrientations: ["zoom"], zoomAvailable: true, accessibilityLabel: "Fingers" },
  { id: "wrists", label: "Wrists", supportedOrientations: ["front", "back", "zoom"], zoomAvailable: true, accessibilityLabel: "Wrists" },
  { id: "left_leg", label: "Left leg", supportedOrientations: ["front", "back", "left"], zoomAvailable: true, accessibilityLabel: "Left leg" },
  { id: "right_leg", label: "Right leg", supportedOrientations: ["front", "back", "right"], zoomAvailable: true, accessibilityLabel: "Right leg" },
  { id: "knees", label: "Knees", supportedOrientations: ["front", "back", "zoom"], zoomAvailable: true, accessibilityLabel: "Knees" },
  { id: "ankles", label: "Ankles", supportedOrientations: ["front", "back", "zoom"], zoomAvailable: true, accessibilityLabel: "Ankles" },
  { id: "left_foot", label: "Left foot", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Left foot" },
  { id: "right_foot", label: "Right foot", supportedOrientations: ["front", "zoom"], zoomAvailable: true, accessibilityLabel: "Right foot" },
  { id: "toes", label: "Toes", supportedOrientations: ["zoom"], zoomAvailable: true, accessibilityLabel: "Toes" },
  { id: "joints", label: "Joints (general)", supportedOrientations: ["front", "back", "zoom"], zoomAvailable: true, accessibilityLabel: "Joints general" },
  { id: "skin_surface", label: "Skin surface", supportedOrientations: ["front", "back"], zoomAvailable: false, accessibilityLabel: "Skin surface" },
];

export const ASCLEPIAN_ZOOM_REGIONS = [
  { id: "head", label: "Head detail" },
  { id: "hands", label: "Hands detail" },
  { id: "feet", label: "Feet detail" },
  { id: "torso", label: "Torso detail" },
  { id: "joints", label: "Joints detail" },
  { id: "spine", label: "Spine detail" },
] as const;

export function regionsForOrientation(orientation: AsclepianBodyOrientation): BodyRegionDef[] {
  return ASCLEPIAN_BODY_REGIONS.filter((r) => r.supportedOrientations.includes(orientation));
}

export function bodyRegionLabel(id: string): string {
  return ASCLEPIAN_BODY_REGIONS.find((r) => r.id === id)?.label ?? id.replace(/_/g, " ");
}
