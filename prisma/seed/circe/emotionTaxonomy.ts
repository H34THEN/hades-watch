/** L1/L2/L3 emotion taxonomy for CIRCE seed — Phase 2 expanded set. */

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
      { l2: "Settled", l3: ["calm", "safe", "grounded", "steady", "peaceful", "okay enough"] },
      { l2: "Grounded", l3: ["rooted", "present", "anchored", "still"] },
      { l2: "Protected", l3: ["sheltered", "held", "guarded", "softened"] },
      { l2: "Softened", l3: ["ease", "quiet", "gentle", "rested"] },
    ],
  },
  {
    l1: "Joy / Interest",
    l1Description: "Lightness, curiosity, or pleasant engagement.",
    l2Items: [
      { l2: "Warmth", l3: ["warm", "tender warmth", "open warmth", "bright"] },
      { l2: "Curiosity", l3: ["curious", "interested", "attentive", "exploring"] },
      { l2: "Pleasure", l3: ["content", "appreciative", "satisfied", "pleased"] },
      { l2: "Play", l3: ["amused", "playful", "delighted", "lighthearted"] },
    ],
  },
  {
    l1: "Energy / Activation",
    l1Description: "Movement, alertness, or forward push.",
    l2Items: [
      { l2: "Energized", l3: ["energized", "awake", "motivated", "ready"] },
      { l2: "Restless", l3: ["restless", "buzzing", "antsy", "wired"] },
      { l2: "Anticipating", l3: ["anticipating", "expectant", "poised", "waiting"] },
      { l2: "Charged", l3: ["charged", "activated", "keyed up", "alert"] },
    ],
  },
  {
    l1: "Sadness / Grief",
    l1Description: "Loss, heaviness, or tender sorrow.",
    l2Items: [
      { l2: "Heavy", l3: ["sad", "heavy-hearted", "weighed", "slow"] },
      { l2: "Lonely", l3: ["lonely", "apart", "isolated", "missing connection"] },
      { l2: "Missing", l3: ["grieving", "longing", "hollow", "absent"] },
      { l2: "Tender", l3: ["tender", "soft sorrow", "disappointed", "fragile"] },
    ],
  },
  {
    l1: "Anger / Boundary",
    l1Description: "Friction, protection, or limit-setting.",
    l2Items: [
      { l2: "Irritation", l3: ["irritated", "annoyed", "prickly", "tense"] },
      { l2: "Frustration", l3: ["frustrated", "blocked", "stuck", "impatient"] },
      { l2: "Boundary", l3: ["protective", "firm", "done", "guarded"] },
      { l2: "Heat", l3: ["angry", "hot", "sharp", "resentful"] },
    ],
  },
  {
    l1: "Fear / Anxiety",
    l1Description: "Uncertainty, vigilance, or unease.",
    l2Items: [
      { l2: "Worry", l3: ["anxious", "worried", "uneasy", "concerned"] },
      { l2: "Alarm", l3: ["afraid", "startled", "alarmed", "bracing"] },
      { l2: "Unsettled", l3: ["unsettled", "on edge", "scanning", "tight"] },
      { l2: "Avoidance", l3: ["avoidant", "pulling back", "hesitant", "wary"] },
    ],
  },
  {
    l1: "Shame / Self-Conscious",
    l1Description: "Turned inward, exposed, or self-watching.",
    l2Items: [
      { l2: "Exposed", l3: ["exposed", "visible", "raw", "seen"] },
      { l2: "Regret", l3: ["guilty", "regretful", "sorry", "wishing otherwise"] },
      { l2: "Self-Doubt", l3: ["self-conscious", "doubtful", "not enough", "small"] },
      { l2: "Smallness", l3: ["ashamed", "shrunken", "hidden", "withdrawn"] },
    ],
  },
  {
    l1: "Disconnection / Numbness",
    l1Description: "Far away, muted, or hard to reach.",
    l2Items: [
      { l2: "Numb", l3: ["numb", "muted", "flat", "offline"] },
      { l2: "Distant", l3: ["distant", "far", "removed", "elsewhere"] },
      { l2: "Foggy", l3: ["foggy", "unclear", "hazy", "slow to reach"] },
      { l2: "Shutdown", l3: ["shut down", "blank", "empty", "gone quiet"] },
    ],
  },
  {
    l1: "Stress / Overwhelm",
    l1Description: "Too much signal, too fast.",
    l2Items: [
      { l2: "Too Much", l3: ["overwhelmed", "flooded", "too much", "full"] },
      { l2: "Pressure", l3: ["stressed", "pressured", "compressed", "pushed"] },
      { l2: "Overload", l3: ["overloaded", "saturated", "maxed", "spilling"] },
      { l2: "Urgency", l3: ["rushed", "urgent", "stretched thin", "racing"] },
    ],
  },
  {
    l1: "Confusion / Uncertainty",
    l1Description: "Unclear, mixed, or not-yet-named.",
    l2Items: [
      { l2: "Unsure", l3: ["unsure", "not sure", "uncertain", "unknown"] },
      { l2: "Mixed", l3: ["mixed", "conflicted", "both/and", "tangled"] },
      { l2: "Searching", l3: ["searching", "questioning", "in between", "open-ended"] },
      { l2: "Unclear", l3: ["confused", "unclear", "fuzzy", "hard to name"] },
    ],
  },
  {
    l1: "Care / Connection",
    l1Description: "Warmth toward others or being held in relation.",
    l2Items: [
      { l2: "Affection", l3: ["affectionate", "loving", "warm toward", "tender"] },
      { l2: "Belonging", l3: ["connected", "belonging", "included", "with others"] },
      { l2: "Concern", l3: ["concerned", "watchful", "caring", "attentive to others"] },
      { l2: "Compassion", l3: ["compassionate", "gentle toward", "offering care", "soft heart"] },
    ],
  },
  {
    l1: "Body-Led / Unknown",
    l1Description: "Sensation-first; meaning optional.",
    l2Items: [
      { l2: "Body First", l3: ["body-led", "physical", "felt", "somatic"] },
      { l2: "Unknown", l3: ["unknown", "unnamed", "not sure", "no words yet"] },
      { l2: "Not Yet Named", l3: ["not yet named", "emerging", "unclear tone", "in process"] },
      { l2: "Skip", l3: ["skip", "pass", "none", "rather not say"] },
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

/** All L3 labels for secondary tag picker. */
export function buildSecondaryTagOptions(): string[] {
  const tags = new Set<string>();
  for (const row of buildEmotionTaxonomySeed()) {
    tags.add(row.l3);
  }
  tags.add("Not Sure");
  tags.add("Skip");
  return [...tags].sort((a, b) => a.localeCompare(b));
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
