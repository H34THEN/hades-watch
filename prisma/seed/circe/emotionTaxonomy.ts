/** L1/L2/L3 emotion taxonomy starter entries for CIRCE seed. */

export type TaxonomySeedRow = {
  l1: string;
  l1Description?: string;
  l2: string;
  l2Description?: string;
  l3: string;
  l3Description?: string;
  colorPlaceholder?: string;
  sortOrder: number;
};

const GROUPS: { l1: string; l1Description: string; l2Items: { l2: string; l3: string[] }[] }[] = [
  {
    l1: "Calm / Safe",
    l1Description: "Settled, protected, or quietly present.",
    l2Items: [
      { l2: "Calm", l3: ["Quiet", "Still", "Soft"] },
      { l2: "Safe", l3: ["Held", "Sheltered", "Grounded"] },
    ],
  },
  {
    l1: "Joy / Interest",
    l1Description: "Lightness, curiosity, or pleasant engagement.",
    l2Items: [
      { l2: "Joy", l3: ["Bright", "Playful", "Warm"] },
      { l2: "Interest", l3: ["Curious", "Attentive", "Open"] },
    ],
  },
  {
    l1: "Energy / Activation",
    l1Description: "Movement, alertness, or forward push.",
    l2Items: [
      { l2: "Energy", l3: ["Energized", "Restless", "Buzzing"] },
      { l2: "Activation", l3: ["Alert", "Keyed up", "Ready"] },
    ],
  },
  {
    l1: "Sadness / Grief",
    l1Description: "Loss, heaviness, or tender sorrow.",
    l2Items: [
      { l2: "Sadness", l3: ["Heavy", "Tender", "Quiet"] },
      { l2: "Grief", l3: ["Missing", "Hollow", "Slow"] },
    ],
  },
  {
    l1: "Anger / Boundary",
    l1Description: "Friction, protection, or limit-setting.",
    l2Items: [
      { l2: "Anger", l3: ["Hot", "Sharp", "Firm"] },
      { l2: "Boundary", l3: ["Blocked", "Protective", "Done"] },
    ],
  },
  {
    l1: "Fear / Anxiety",
    l1Description: "Uncertainty, vigilance, or unease.",
    l2Items: [
      { l2: "Fear", l3: ["Afraid", "Wary", "Braced"] },
      { l2: "Anxiety", l3: ["Unsettled", "Scanning", "Tight"] },
    ],
  },
  {
    l1: "Shame / Self-Conscious",
    l1Description: "Turned inward, exposed, or self-watching.",
    l2Items: [
      { l2: "Shame", l3: ["Small", "Hidden", "Withdrawn"] },
      { l2: "Self-Conscious", l3: ["Observed", "Awkward", "Uncertain"] },
    ],
  },
  {
    l1: "Disconnection / Numbness",
    l1Description: "Far away, muted, or hard to reach.",
    l2Items: [
      { l2: "Disconnection", l3: ["Distant", "Far", "Flat"] },
      { l2: "Numbness", l3: ["Muted", "Blank", "Offline"] },
    ],
  },
  {
    l1: "Stress / Overwhelm",
    l1Description: "Too much signal, too fast.",
    l2Items: [
      { l2: "Stress", l3: ["Tense", "Pushed", "Compressed"] },
      { l2: "Overwhelm", l3: ["Flooded", "Full", "Too much"] },
    ],
  },
  {
    l1: "Confusion / Uncertainty",
    l1Description: "Unclear, mixed, or not-yet-named.",
    l2Items: [
      { l2: "Confusion", l3: ["Mixed", "Unclear", "Spinning"] },
      { l2: "Uncertainty", l3: ["Unknown", "Not sure", "In between"] },
    ],
  },
  {
    l1: "Care / Connection",
    l1Description: "Warmth toward others or being held in relation.",
    l2Items: [
      { l2: "Care", l3: ["Tender", "Gentle", "Offering"] },
      { l2: "Connection", l3: ["Linked", "Seen", "Together"] },
    ],
  },
  {
    l1: "Body-Led / Unknown",
    l1Description: "Sensation-first; meaning optional.",
    l2Items: [
      { l2: "Body-Led", l3: ["Physical", "Felt", "Present"] },
      { l2: "Unknown", l3: ["Unnamed", "Not sure", "Skip"] },
    ],
  },
];

export function buildEmotionTaxonomySeed(): TaxonomySeedRow[] {
  const rows: TaxonomySeedRow[] = [];
  let order = 0;
  for (const group of GROUPS) {
    for (const l2 of group.l2Items) {
      for (const l3 of l2.l3) {
        rows.push({
          l1: group.l1,
          l1Description: group.l1Description,
          l2: l2.l2,
          l3,
          sortOrder: order++,
        });
      }
    }
  }
  return rows;
}

export const CIRCE_COLOR_PRESET_SEED = [
  { label: "CYAN", hex: "#7DF9FF", sortOrder: 0 },
  { label: "GREEN", hex: "#68D391", sortOrder: 1 },
  { label: "RED", hex: "#F56565", sortOrder: 2 },
  { label: "GRAY", hex: "#A0AEC0", sortOrder: 3 },
  { label: "YELLOW", hex: "#F6E05E", sortOrder: 4 },
  { label: "PINK", hex: "#F687B3", sortOrder: 5 },
  { label: "PURPLE", hex: "#B794F4", sortOrder: 6 },
  { label: "SLATE", hex: "#4A5568", sortOrder: 7 },
] as const;

export const CIRCE_REGULATION_TOOL_SEED = [
  {
    slug: "breathing",
    title: "Breathing",
    description: "Inhale 4 · Hold 2 · Exhale 6 · 3 rounds default.",
    steps: ["Inhale 4", "Hold 2", "Exhale 6", "3 rounds default"],
    sortOrder: 0,
  },
  {
    slug: "body-anchor",
    title: "Body Anchor",
    description: "Ground through contact and nearby safety.",
    steps: [
      "find contact with the ground",
      "notice your hands",
      "soften your jaw if you can",
      "name one safe object nearby",
    ],
    sortOrder: 1,
  },
  {
    slug: "54321",
    title: "5-4-3-2-1 Grounding",
    description: "Notice senses one count at a time.",
    steps: [
      "notice 5 things you can see",
      "notice 4 things you can feel",
      "notice 3 things you can hear",
      "notice 2 things you can smell",
      "notice 1 taste, or imagine one",
    ],
    sortOrder: 2,
  },
  {
    slug: "sensory-reset",
    title: "Sensory Reset",
    description: "Less input now. One anchor at a time.",
    steps: [
      "less input now",
      "choose one anchor",
      "soften the screen if needed",
      "notice one safe object",
      "no words needed",
    ],
    sortOrder: 3,
  },
  {
    slug: "bilateral-tap",
    title: "Bilateral Tap Visual Pacer",
    description: "Follow the left/right pulse if useful.",
    steps: [
      "follow the left/right pulse if useful",
      "pause whenever needed",
      "choose a pace that feels safe",
      "save the session only if you want",
    ],
    sortOrder: 4,
  },
] as const;
