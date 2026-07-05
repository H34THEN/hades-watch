import type {
  AuxiliaryPanzerPersonalityPrompts,
  AuxiliaryPanzerRandomTable,
} from "../types";

/** d12 callsign fragment table from the brief. */
export const AUXILIARY_PANZER_CALLSIGN_FRAGMENTS: AuxiliaryPanzerRandomTable = {
  id: "random-callsign-fragments",
  slug: "callsign-fragments",
  name: "Callsign Fragments",
  entries: [
    "Ash",
    "Bone",
    "Hex",
    "Neon",
    "Static",
    "Gate",
    "Mercy",
    "Grin",
    "Null",
    "Thorn",
    "Echo",
    "Pomegranate",
  ],
};

/** d12 callsign suffix table from the brief. */
export const AUXILIARY_PANZER_CALLSIGN_SUFFIXES: AuxiliaryPanzerRandomTable = {
  id: "random-callsign-suffixes",
  slug: "callsign-suffixes",
  name: "Callsign Suffixes",
  entries: [
    "Warden",
    "Rat",
    "Saint",
    "Key",
    "Lantern",
    "Knife",
    "Scribe",
    "Moth",
    "Engine",
    "Ghost",
    "Crown",
    "Signal",
  ],
};

export const AUXILIARY_PANZER_PERSONALITY_PROMPTS: AuxiliaryPanzerPersonalityPrompts = {
  traits: [
    "What habit makes this character recognizable in a crowd?",
    "What small ritual do they perform when nervous?",
    "What object do they always carry or fidget with?",
    "What phrase do allies hear them say too often?",
    "What skill do they show off even when nobody asked?",
  ],
  ideals: [
    "What principle would they protect even at personal cost?",
    "What kind of world do they quietly want to leave behind?",
    "What promise do they refuse to break?",
    "What truth is worth protecting?",
    "What does justice mean to them on a bad day?",
  ],
  bonds: [
    "Who or what keeps them from disappearing into themselves?",
    "Who has seen them fail and stayed?",
    "Which place still feels like home no matter how far they travel?",
    "Who taught them the most important lesson they know?",
    "What group, family, or cause would they drop everything for?",
  ],
  flaws: [
    "What pattern gets them into trouble?",
    "What fear do they hide behind bravado or silence?",
    "What temptation do they struggle to resist?",
    "What grudge do they nurture longer than they should?",
    "When do they trust the wrong person or signal?",
  ],
  goals: [
    "What would make this journey feel worth it?",
    "What do they want to prove—to others or to themselves?",
    "What debt, quest, or mystery drives them forward?",
    "What would they do if fear stopped mattering for one week?",
    "What change do they hope to see before they rest?",
  ],
  allies: [
    "Who has seen them fail and stayed?",
    "Who covers a weakness they cannot admit?",
    "Who do they trust with secrets they hide from everyone else?",
    "Which contact always picks up when the signal goes bad?",
    "Who would vouch for them when reputation alone would fail?",
  ],
  rivals: [
    "Who understands them too well?",
    "Who competes for the same goal or title?",
    "Who represents a path they refused but still envy?",
    "Who exposes their flaws with a single look?",
    "Who did they wrong and never fully made amends with?",
  ],
  secrets: [
    "What truth are they not ready to explain?",
    "What name or event do they erase from casual conversation?",
    "What power, debt, or identity do they hide?",
    "What did they witness that changed them forever?",
    "What would happen if their closest ally learned the whole story?",
  ],
  comforts: [
    "What small ritual helps them feel real again?",
    "What food, song, or scent pulls them back to calm?",
    "What place or object makes the world feel survivable?",
    "Who or what do they seek after a hard fight?",
    "What mundane pleasure do they protect fiercely?",
  ],
};

export const AUXILIARY_PANZER_RANDOM_TABLES = {
  callsignFragments: AUXILIARY_PANZER_CALLSIGN_FRAGMENTS,
  callsignSuffixes: AUXILIARY_PANZER_CALLSIGN_SUFFIXES,
  personalityPrompts: AUXILIARY_PANZER_PERSONALITY_PROMPTS,
} as const;
