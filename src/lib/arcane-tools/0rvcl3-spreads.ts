import type { OracleSpreadDefinition } from "@/lib/arcane-tools/0rvcl3-types";

export const ORVCL3_SPREADS: OracleSpreadDefinition[] = [
  {
    slug: "three-signal",
    title: "Three Signal Spread",
    description:
      "A simple three-card reflection on what is present, what is obscured, and what action or perspective might help.",
    cardCount: 3,
    sortOrder: 0,
    positions: [
      {
        id: "current-signal",
        title: "Current Signal",
        description: "What is visible or active in the current signal.",
      },
      {
        id: "hidden-static",
        title: "Hidden Static",
        description: "What may be blocked, distorted, inverted, hidden, or asking for attention.",
      },
      {
        id: "next-step",
        title: "Next Step",
        description: "A possible question, action, care practice, or perspective to move with agency.",
      },
    ],
  },
  {
    slug: "gate-shadow-key",
    title: "Gate / Shadow / Key",
    description:
      "A threshold reading about what you are approaching, what complicates it, and what unlocks movement.",
    cardCount: 3,
    sortOrder: 1,
    positions: [
      {
        id: "gate",
        title: "The Gate",
        description: "The threshold, opportunity, or situation being approached.",
      },
      {
        id: "shadow",
        title: "The Shadow",
        description: "The hidden fear, blockage, inversion, or complication.",
      },
      {
        id: "key",
        title: "The Key",
        description: "The question, resource, choice, or care practice that may unlock movement.",
      },
    ],
  },
  {
    slug: "body-signal-path",
    title: "Body / Signal / Path",
    description:
      "A CIRCE-adjacent spread that starts with embodied awareness, then emotional/mental signal, then next supportive step.",
    cardCount: 3,
    sortOrder: 2,
    positions: [
      {
        id: "body",
        title: "Body",
        description: "What the body, material life, or grounded self may be carrying.",
      },
      {
        id: "signal",
        title: "Signal",
        description: "What thought, emotion, pattern, or intuition is transmitting.",
      },
      {
        id: "path",
        title: "Path",
        description: "A possible next step, support, question, or route forward.",
      },
    ],
  },
  {
    slug: "underwatch-cross",
    title: "The Underwatch Cross",
    description:
      "A five-card spread for mapping the visible signal, hidden static, root system, pressure point, and next lantern.",
    cardCount: 5,
    sortOrder: 3,
    positions: [
      {
        id: "visible-signal",
        title: "Visible Signal",
        description: "What is most visible or active in the current situation.",
      },
      {
        id: "hidden-static",
        title: "Hidden Static",
        description: "What may be obscured, distorted, unspoken, or inverted.",
      },
      {
        id: "root-system",
        title: "Root System",
        description: "What deeper pattern, history, need, or foundation may be feeding the moment.",
      },
      {
        id: "pressure-point",
        title: "Pressure Point",
        description: "Where tension, choice, or friction may be collecting.",
      },
      {
        id: "next-lantern",
        title: "Next Lantern",
        description: "A possible question, care practice, perspective, or next step.",
      },
    ],
  },
];

export const ORVCL3_SPREAD_BY_SLUG = Object.fromEntries(ORVCL3_SPREADS.map((s) => [s.slug, s]));
