/** Grouped body area and sensation selectors for Phase 3 check-in depth. */

export const CIRCE_BODY_AREA_GROUPS = [
  {
    label: "Common Signal Zones",
    hint: "A rough answer is enough.",
    options: [
      "Head",
      "Jaw",
      "Throat",
      "Chest",
      "Shoulders",
      "Hands",
      "Stomach",
      "Hips",
      "Legs",
      "Whole Body",
      "Breath",
      "Skin",
    ],
  },
  {
    label: "Expanded Signal Zones",
    options: [
      "Eyes",
      "Forehead",
      "Temples",
      "Neck",
      "Upper Back",
      "Lower Back",
      "Ribs",
      "Heart Area",
      "Solar Plexus",
      "Pelvis",
      "Arms",
      "Feet",
      "Knees",
      "Calves",
      "Ankles",
      "Somewhere Else",
      "Not Sure",
      "Skip",
    ],
  },
] as const;

export const CIRCE_BODY_SENSATION_GROUPS = [
  {
    label: "Pressure / Tension",
    options: ["Tight", "Pressure", "Clenched", "Blocked", "Sore", "Tender"],
  },
  {
    label: "Temperature",
    options: ["Warm", "Cold", "Burning"],
  },
  {
    label: "Energy / Movement",
    options: ["Buzzing", "Tingling", "Electric", "Fluttering", "Restless"],
  },
  {
    label: "Weight / Space",
    options: ["Heavy", "Light", "Floating", "Empty", "Full", "Hollow"],
  },
  {
    label: "Pain-like / Sharpness",
    options: ["Sharp", "Dull"],
  },
  {
    label: "Connection",
    options: ["Numb", "Open", "Not Sure", "Skip"],
  },
] as const;

export const MAX_SECONDARY_BODY_AREAS = 3;
export const MAX_SECONDARY_BODY_SENSATIONS = 3;

export function allBodyAreasFlat(): string[] {
  return CIRCE_BODY_AREA_GROUPS.flatMap((g) => [...g.options]);
}

export function allBodySensationsFlat(): string[] {
  return CIRCE_BODY_SENSATION_GROUPS.flatMap((g) => [...g.options]);
}
