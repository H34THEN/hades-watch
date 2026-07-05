import type { SigilveinAett, SigilveinRune } from "./types";

export type { SigilveinAett, SigilveinRune };

export type SigilveinAettDefinition = {
  slug: SigilveinAett;
  label: string;
  order: number;
  runeSlugs: string[];
};

export const SIGILVEIN_RUNES: SigilveinRune[] = [
  {
    id: "sigilvein-rune-fehu",
    slug: "fehu",
    order: 1,
    aett: "freyja",
    runeName: "Fehu",
    unicodeGlyph: "ᚠ",
    transliteration: "F",
    literalMeaning: "cattle / movable wealth",
    coreKeywords: ["resources", "value", "exchange", "stewardship", "abundance"],
    uprightKeywords: [
      "earned resources",
      "practical support",
      "circulation",
      "care with value",
    ],
    shadowKeywords: [
      "hoarding",
      "scarcity fear",
      "unstable gain",
      "being owned by what you own",
    ],
    hadesWatchTitle: "The Pomegranate Ledger",
    hadesWatchSignal:
      "The Dead Index opens a red account. Not all wealth is coin; some is food, time, medicine, shelter, trust, and access.",
    uprightMeaning:
      "Fehu may suggest resources entering motion. It can reflect practical support, income, supplies, generosity, or the need to treat value as something that circulates rather than fossilizes. In Hades Watch language, this glyph asks what keeps the cell alive.",
    shadowMeaning:
      "In shadow, Fehu can reflect fear around scarcity, clinging to status, exploitative exchange, or confusing survival resources with self-worth. It may invite a check on what is being hoarded, extracted, or priced too high.",
    reflectionPrompt:
      "What resource do I need to steward more wisely, and what resource am I afraid to let move?",
    culturalNote:
      "Modern rune readers often associate Fehu with wealth or cattle; SIGILVEIN treats this as symbolic resource flow, not a guaranteed financial sign.",
    uiIcon: "icon-rune-fehu",
    colorToken: "veinRed",
    alt: "Rune Fehu, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-uruz",
    slug: "uruz",
    order: 2,
    aett: "freyja",
    runeName: "Uruz",
    unicodeGlyph: "ᚢ",
    transliteration: "U",
    literalMeaning: "aurochs / wild strength",
    coreKeywords: ["vitality", "endurance", "raw power", "resilience", "embodiment"],
    uprightKeywords: ["strength", "recovery", "stamina", "instinct", "embodied courage"],
    shadowKeywords: [
      "depletion",
      "force without care",
      "stubbornness",
      "ignoring the body",
    ],
    hadesWatchTitle: "The Black Clinic Pulse",
    hadesWatchSignal:
      "A pulse returns under the concrete. The body is not a machine part. The living system speaks first.",
    uprightMeaning:
      "Uruz may suggest renewed vitality, embodied strength, survival power, or the ability to keep going without becoming cruel to yourself. It can reflect a need to listen to instinct, stamina, and recovery rhythms.",
    shadowMeaning:
      "In shadow, Uruz can reflect burnout, overexertion, brute force, or mistaking toughness for wellness. It may ask whether strength is being used to protect life or to override warning signals.",
    reflectionPrompt:
      "Where is my body asking for strength, and where is it asking for repair?",
    culturalNote:
      "Modern associations with the aurochs often emphasize vitality and untamed strength.",
    uiIcon: "icon-rune-uruz",
    colorToken: "underclinicGreen",
    alt: "Rune Uruz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-thurisaz",
    slug: "thurisaz",
    order: 3,
    aett: "freyja",
    runeName: "Thurisaz",
    unicodeGlyph: "ᚦ",
    transliteration: "TH",
    literalMeaning: "thorn / giant",
    coreKeywords: ["defense", "threshold", "friction", "reactive force", "disruption"],
    uprightKeywords: [
      "boundaries",
      "protection",
      "necessary pause",
      "defensive awareness",
    ],
    shadowKeywords: [
      "escalation",
      "impulsive reaction",
      "harm through defensiveness",
      "unresolved anger",
    ],
    hadesWatchTitle: "The Thorn Firewall",
    hadesWatchSignal:
      "A thorn grows in the access port. Not every blocked gate is an enemy; some are protecting the wound behind it.",
    uprightMeaning:
      "Thurisaz may suggest a threshold where caution, boundaries, and defensive awareness matter. It can reflect a useful pause before action, a need to check motives, or the presence of friction that reveals what needs protection.",
    shadowMeaning:
      "In shadow, Thurisaz can reflect reactivity, escalation, rage loops, or a boundary that has become a weapon against connection. It invites reflection before striking, posting, deciding, or closing the gate.",
    reflectionPrompt:
      "What boundary is protective, and what reaction might be trying to become a wound with teeth?",
    culturalNote:
      "Thurisaz has varied interpretive associations; SIGILVEIN frames it as symbolic friction and threshold defense, not an instruction to attack.",
    uiIcon: "icon-rune-thurisaz",
    colorToken: "veinRed",
    alt: "Rune Thurisaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-ansuz",
    slug: "ansuz",
    order: 4,
    aett: "freyja",
    runeName: "Ansuz",
    unicodeGlyph: "ᚨ",
    transliteration: "A",
    literalMeaning: "god / ancestral voice / mouth",
    coreKeywords: ["communication", "message", "wisdom", "signal", "inspiration"],
    uprightKeywords: ["clear speech", "received message", "learning", "wise counsel"],
    shadowKeywords: [
      "distortion",
      "manipulation",
      "silence",
      "misread signal",
      "empty authority",
    ],
    hadesWatchTitle: "The Oracle Mouth",
    hadesWatchSignal:
      "The Oracular Circuit catches a voice inside the static. Not every broadcast is prophecy; not every silence is absence.",
    uprightMeaning:
      "Ansuz may suggest communication, insight, study, conversation, or a message that deserves careful listening. It can reflect a moment where language becomes a bridge, instruction, or transmission.",
    shadowMeaning:
      "In shadow, Ansuz can reflect misinformation, miscommunication, performative wisdom, or difficulty trusting your own voice. It may invite source-checking and quieter listening before response.",
    reflectionPrompt:
      "What message am I receiving, and what source deserves verification?",
    culturalNote:
      "Modern readers often connect Ansuz to divine/ancestral speech or communication; SIGILVEIN translates this into signal literacy.",
    uiIcon: "icon-rune-ansuz",
    colorToken: "oracleViolet",
    alt: "Rune Ansuz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-raidho",
    slug: "raidho",
    order: 5,
    aett: "freyja",
    runeName: "Raidho",
    unicodeGlyph: "ᚱ",
    transliteration: "R",
    literalMeaning: "ride / journey / road",
    coreKeywords: ["journey", "rhythm", "movement", "right order", "route"],
    uprightKeywords: ["aligned movement", "travel", "process", "timing", "ritual order"],
    shadowKeywords: [
      "stalled path",
      "wrong rhythm",
      "forced route",
      "drifting without intention",
    ],
    hadesWatchTitle: "The Underrail Route",
    hadesWatchSignal:
      "The underrail map redraws itself. The route is not just where you go; it is how you move through the dark.",
    uprightMeaning:
      "Raidho may suggest movement, travel, process, rhythm, or choosing a path with intention. It can reflect alignment between action and direction.",
    shadowMeaning:
      "In shadow, Raidho can reflect delays, disorientation, a forced path, or movement without meaning. It may ask whether the current route still serves the destination.",
    reflectionPrompt:
      "What route am I on, and what rhythm would make the journey more honest?",
    culturalNote:
      "Raidho is commonly associated with riding, travel, and ordered movement.",
    uiIcon: "icon-rune-raidho",
    colorToken: "foundryBronze",
    alt: "Rune Raidho, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-kenaz",
    slug: "kenaz",
    order: 6,
    aett: "freyja",
    runeName: "Kenaz",
    unicodeGlyph: "ᚲ",
    transliteration: "K",
    literalMeaning: "torch / illumination",
    coreKeywords: ["illumination", "craft", "skill", "revelation", "making"],
    uprightKeywords: ["insight", "creativity", "technical skill", "learning", "useful fire"],
    shadowKeywords: [
      "burnout",
      "false illumination",
      "hidden wound",
      "misuse of knowledge",
    ],
    hadesWatchTitle: "The Foundry Torch",
    hadesWatchSignal:
      "A torch lights the workbench. What it reveals can be repaired, but first it must be seen.",
    uprightMeaning:
      "Kenaz may suggest insight, creativity, skill, study, repair, or a light brought to an unclear problem. It can reflect the Daedalus Foundry principle that knowledge becomes sacred when it helps something survive.",
    shadowMeaning:
      "In shadow, Kenaz can reflect burnout, painful exposure, false certainty, or knowledge used without care. It may ask whether the torch is illuminating or scorching.",
    reflectionPrompt:
      "What needs light, and what kind of light would be gentle enough to reveal it?",
    culturalNote:
      "Kenaz has more than one traditional association; SIGILVEIN emphasizes its common modern reading as torch and creative illumination.",
    uiIcon: "icon-rune-kenaz",
    colorToken: "foundryBronze",
    alt: "Rune Kenaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-gebo",
    slug: "gebo",
    order: 7,
    aett: "freyja",
    runeName: "Gebo",
    unicodeGlyph: "ᚷ",
    transliteration: "G",
    literalMeaning: "gift",
    coreKeywords: ["gift", "exchange", "reciprocity", "partnership", "obligation"],
    uprightKeywords: ["mutual support", "generosity", "balance", "honorable exchange"],
    shadowKeywords: [
      "imbalance",
      "strings attached",
      "debt of affection",
      "unequal giving",
    ],
    hadesWatchTitle: "The Mutual Aid Cross",
    hadesWatchSignal:
      "Two hands meet over the breach. A gift is clean only when no chain is hidden inside it.",
    uprightMeaning:
      "Gebo may suggest reciprocity, partnership, gifting, mutual aid, or the sacred balance of giving and receiving. It can reflect a bond strengthened through fair exchange.",
    shadowMeaning:
      "In shadow, Gebo can reflect obligation disguised as kindness, overgiving, underreceiving, or transactional care. Because the glyph is visually symmetrical, SIGILVEIN treats its shadow as relational imbalance rather than a literal reversal.",
    reflectionPrompt:
      "Where is exchange nourishing, and where has a gift become a hidden leash?",
    culturalNote:
      "Gebo is often read as gift or exchange; SIGILVEIN keeps this as relational reciprocity.",
    uiIcon: "icon-rune-gebo",
    colorToken: "veinRed",
    alt: "Rune Gebo, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-wunjo",
    slug: "wunjo",
    order: 8,
    aett: "freyja",
    runeName: "Wunjo",
    unicodeGlyph: "ᚹ",
    transliteration: "W / V",
    literalMeaning: "joy",
    coreKeywords: ["joy", "harmony", "belonging", "morale", "delight"],
    uprightKeywords: ["shared joy", "belonging", "relief", "morale", "small victory"],
    shadowKeywords: ["alienation", "forced cheer", "fragile harmony", "joy deferred"],
    hadesWatchTitle: "The Styx Riot Smile",
    hadesWatchSignal:
      "The Styx Rats laugh in the tunnel, and the whole grid remembers it still has a heart.",
    uprightMeaning:
      "Wunjo may suggest joy, harmony, relief, fellowship, or morale returning after strain. It can reflect the rebellious importance of delight that does not deny pain.",
    shadowMeaning:
      "In shadow, Wunjo can reflect disconnection, loneliness, forced positivity, or happiness postponed until impossible conditions are met. It may ask where joy has been exiled.",
    reflectionPrompt:
      "What form of joy would be honest, sustainable, and not rented from the machine?",
    culturalNote:
      "Wunjo is broadly associated with joy or pleasure in modern rune-reading systems.",
    uiIcon: "icon-rune-wunjo",
    colorToken: "boneRune",
    alt: "Rune Wunjo, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-hagalaz",
    slug: "hagalaz",
    order: 9,
    aett: "heimdall",
    runeName: "Hagalaz",
    unicodeGlyph: "ᚺ",
    transliteration: "H",
    literalMeaning: "hail",
    coreKeywords: ["disruption", "weather", "crisis pattern", "cleansing break", "impact"],
    uprightKeywords: [
      "unavoidable disruption",
      "pattern break",
      "adaptation",
      "release of brittle structures",
    ],
    shadowKeywords: ["chaos fixation", "fear of change", "repeated damage", "refusal to shelter"],
    hadesWatchTitle: "The Glass Storm",
    hadesWatchSignal:
      "Hail hits the neon roof. The fragile system shatters first; what survives tells the truth.",
    uprightMeaning:
      "Hagalaz may suggest disruption, sudden change, environmental pressure, or a storm that interrupts false stability. It can reflect a need to adapt rather than pretend the weather is not happening.",
    shadowMeaning:
      "In shadow, Hagalaz can reflect chaos loops, catastrophizing, or repeated exposure without protection. It may invite shelter, grounding, and attention to what can be stabilized.",
    reflectionPrompt:
      "What is breaking because it was brittle, and what needs shelter while the storm passes?",
    culturalNote:
      "Hagalaz is commonly linked with hail and disruptive natural force; SIGILVEIN avoids presenting it as inevitable disaster.",
    uiIcon: "icon-rune-hagalaz",
    colorToken: "veinRed",
    alt: "Rune Hagalaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-nauthiz",
    slug: "nauthiz",
    order: 10,
    aett: "heimdall",
    runeName: "Nauthiz",
    unicodeGlyph: "ᚾ",
    transliteration: "N",
    literalMeaning: "need / constraint",
    coreKeywords: ["need", "pressure", "necessity", "scarcity", "friction"],
    uprightKeywords: ["honest need", "discipline", "survival priority", "useful constraint"],
    shadowKeywords: ["deprivation", "shame around need", "compulsion", "scarcity trap"],
    hadesWatchTitle: "The Red Constraint",
    hadesWatchSignal:
      "A red warning light refuses to turn off. The system is not asking for perfection; it is asking what must be kept alive first.",
    uprightMeaning:
      "Nauthiz may suggest necessity, discipline, survival priorities, or constraint that clarifies what matters. It can reflect the moment where needs must be named without shame.",
    shadowMeaning:
      "In shadow, Nauthiz can reflect deprivation, resentment, coercion, scarcity panic, or confusing need with punishment. It may ask where pressure needs support rather than blame.",
    reflectionPrompt:
      "What need have I been minimizing, and what support would make it less dangerous to name?",
    culturalNote:
      "Nauthiz is often associated with need, necessity, or constraint.",
    uiIcon: "icon-rune-nauthiz",
    colorToken: "veinRed",
    alt: "Rune Nauthiz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-isa",
    slug: "isa",
    order: 11,
    aett: "heimdall",
    runeName: "Isa",
    unicodeGlyph: "ᛁ",
    transliteration: "I",
    literalMeaning: "ice",
    coreKeywords: ["stillness", "pause", "suspension", "preservation", "focus"],
    uprightKeywords: ["pause", "patience", "containment", "clarity through stillness"],
    shadowKeywords: [
      "stagnation",
      "isolation",
      "emotional freezing",
      "delay without purpose",
    ],
    hadesWatchTitle: "The Frozen Cursor",
    hadesWatchSignal:
      "The terminal cursor stops blinking. Nothing is deleted. The system is waiting for heat, not panic.",
    uprightMeaning:
      "Isa may suggest stillness, suspension, preservation, or a necessary pause. It can reflect a time to focus, wait, cool the system, and avoid forcing movement.",
    shadowMeaning:
      "In shadow, Isa can reflect stagnation, numbness, isolation, or refusal to thaw. Because the glyph is visually symmetrical, SIGILVEIN treats its shadow as an energetic freeze rather than a literal reversal.",
    reflectionPrompt:
      "What pause is protecting me, and what freeze is keeping me from returning?",
    culturalNote:
      "Isa is broadly associated with ice, stillness, and delay.",
    uiIcon: "icon-rune-isa",
    colorToken: "boneRune",
    alt: "Rune Isa, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-jera",
    slug: "jera",
    order: 12,
    aett: "heimdall",
    runeName: "Jera",
    unicodeGlyph: "ᛃ",
    transliteration: "J / Y",
    literalMeaning: "year / harvest",
    coreKeywords: ["cycle", "harvest", "timing", "return", "season"],
    uprightKeywords: ["earned results", "right timing", "seasonal growth", "cycle completion"],
    shadowKeywords: ["impatience", "missed season", "repetitive loop", "delayed harvest"],
    hadesWatchTitle: "The Harvest Loop",
    hadesWatchSignal:
      "The archive tags the season. Nothing ripens because it is watched; it ripens because the conditions held.",
    uprightMeaning:
      "Jera may suggest harvest, timing, cyclical progress, or results emerging from sustained conditions. It can reflect patience with processes that cannot be rushed.",
    shadowMeaning:
      "In shadow, Jera can reflect impatience, repetitive cycles, poor timing, or frustration when results are not immediate. Since Jera is often treated as non-reversible, SIGILVEIN frames shadow as seasonal imbalance.",
    reflectionPrompt:
      "What am I cultivating, and what season am I trying to force?",
    culturalNote:
      "Jera is widely associated with year, harvest, and cyclical return.",
    uiIcon: "icon-rune-jera",
    colorToken: "foundryBronze",
    alt: "Rune Jera, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-eihwaz",
    slug: "eihwaz",
    order: 13,
    aett: "heimdall",
    runeName: "Eihwaz",
    unicodeGlyph: "ᛇ",
    transliteration: "EI / Ï",
    literalMeaning: "yew tree",
    coreKeywords: ["endurance", "death-life threshold", "resilience", "spine", "initiation"],
    uprightKeywords: [
      "deep endurance",
      "transformation",
      "liminal strength",
      "rooted protection",
    ],
    shadowKeywords: [
      "fear of transition",
      "rigidity",
      "death-fixation",
      "resistance to change",
    ],
    hadesWatchTitle: "The Yew Firewall",
    hadesWatchSignal:
      "A yew root wraps the old server. The living archive survives by learning the shape of endings.",
    uprightMeaning:
      "Eihwaz may suggest endurance through transformation, a threshold between old and new, or rooted protection during deep change. It can reflect resilience that is quiet, long-lived, and not performative.",
    shadowMeaning:
      "In shadow, Eihwaz can reflect rigidity, fear of endings, fixation on loss, or refusal to cross a necessary threshold. It may ask what needs to be honored before change can proceed.",
    reflectionPrompt:
      "What ending am I resisting, and what root is already helping me survive it?",
    culturalNote:
      "Eihwaz is commonly connected with the yew and liminal endurance in modern interpretations.",
    uiIcon: "icon-rune-eihwaz",
    colorToken: "foundryBronze",
    alt: "Rune Eihwaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-perthro",
    slug: "perthro",
    order: 14,
    aett: "heimdall",
    runeName: "Perthro",
    unicodeGlyph: "ᛈ",
    transliteration: "P",
    literalMeaning: "lot cup / hidden chance; uncertain",
    coreKeywords: ["mystery", "chance", "hidden pattern", "unknown", "emergence"],
    uprightKeywords: ["mystery", "possibility", "hidden variables", "sacred uncertainty"],
    shadowKeywords: [
      "gambling with meaning",
      "secrecy",
      "avoidance",
      "obsession with signs",
    ],
    hadesWatchTitle: "The Sealed Randomizer",
    hadesWatchSignal:
      "A sealed cup rattles in the dark. The Oracular Circuit refuses to show the whole algorithm.",
    uprightMeaning:
      "Perthro may suggest mystery, hidden factors, chance, or a pattern not yet visible. It can reflect humility before uncertainty and curiosity without control.",
    shadowMeaning:
      "In shadow, Perthro can reflect secrecy, projection, sign-chasing, or treating uncertainty like a slot machine. It may invite grounding and honesty about what is not known.",
    reflectionPrompt:
      "What am I trying to know too soon, and what can I do without forcing certainty?",
    culturalNote:
      "Perthro's literal meaning is debated; SIGILVEIN uses common modern associations with lots, chance, and hidden mystery.",
    uiIcon: "icon-rune-perthro",
    colorToken: "oracleViolet",
    alt: "Rune Perthro, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-algiz",
    slug: "algiz",
    order: 15,
    aett: "heimdall",
    runeName: "Algiz",
    unicodeGlyph: "ᛉ",
    transliteration: "Z / final R in some systems",
    literalMeaning: "elk / protection; sometimes sedge",
    coreKeywords: ["protection", "alertness", "sanctuary", "boundary", "guardian signal"],
    uprightKeywords: [
      "protection",
      "guidance",
      "alert intuition",
      "safe perimeter",
      "sacred attention",
    ],
    shadowKeywords: [
      "hypervigilance",
      "false safety",
      "breached boundary",
      "fear posture",
    ],
    hadesWatchTitle: "The Raised Antenna",
    hadesWatchSignal:
      "An antenna rises from the underclinic roof. Protection begins when the signal is noticed early.",
    uprightMeaning:
      "Algiz may suggest protection, alertness, sanctuary, or a boundary that helps life continue. It can reflect intuition that says to slow down, check access, or protect the vulnerable.",
    shadowMeaning:
      "In shadow, Algiz can reflect hypervigilance, fear disguised as wisdom, weakened boundaries, or trusting a false shield. It may ask what safety actually means in the current situation.",
    reflectionPrompt:
      "What protection is real, and what protection is only a comforting interface?",
    culturalNote:
      "Algiz/Elhaz has been misused in extremist contexts. SIGILVEIN rejects that misuse and reads this glyph only through protective, inclusive, anti-hate symbolism.",
    uiIcon: "icon-rune-algiz",
    colorToken: "underclinicGreen",
    alt: "Rune Algiz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-sowilo",
    slug: "sowilo",
    order: 16,
    aett: "heimdall",
    runeName: "Sowilo",
    unicodeGlyph: "ᛊ",
    transliteration: "S",
    literalMeaning: "sun",
    coreKeywords: ["clarity", "success", "vitality", "illumination", "wholeness"],
    uprightKeywords: ["breakthrough", "confidence", "solar clarity", "integrated energy"],
    shadowKeywords: ["burnout", "ego glare", "false triumph", "overexposure"],
    hadesWatchTitle: "The Sun Through Concrete",
    hadesWatchSignal:
      "Sunlight leaks through a crack in the bunker ceiling. Hope is not naive when it grows teeth and roots.",
    uprightMeaning:
      "Sowilo may suggest clarity, vitality, breakthrough, confidence, or a moment when energy aligns. It can reflect hard-won sunlight after pressure.",
    shadowMeaning:
      "In shadow, Sowilo can reflect burnout, ego glare, overexposure, or mistaking brightness for truth. Since the rune is often treated as non-reversible, SIGILVEIN frames shadow as solar imbalance.",
    reflectionPrompt:
      "Where is the light clarifying my path, and where is brightness becoming pressure?",
    culturalNote:
      "Sowilo has also been appropriated in extremist contexts. SIGILVEIN refuses those meanings and keeps the glyph grounded in inclusive symbolism of light, clarity, and vitality.",
    uiIcon: "icon-rune-sowilo",
    colorToken: "boneRune",
    alt: "Rune Sowilo, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-tiwaz",
    slug: "tiwaz",
    order: 17,
    aett: "tyr",
    runeName: "Tiwaz",
    unicodeGlyph: "ᛏ",
    transliteration: "T",
    literalMeaning: "Tyr / justice / oath",
    coreKeywords: ["justice", "courage", "oath", "sacrifice", "principle"],
    uprightKeywords: ["integrity", "disciplined courage", "fair action", "accountable commitment"],
    shadowKeywords: ["false martyrdom", "rigid righteousness", "injustice", "broken oath"],
    hadesWatchTitle: "The Broken Badge Oath",
    hadesWatchSignal:
      "A broken badge is placed on the altar. An oath is only sacred if it protects the living, not the institution.",
    uprightMeaning:
      "Tiwaz may suggest integrity, justice, disciplined courage, or acting according to principle. It can reflect a need for accountability without cruelty.",
    shadowMeaning:
      "In shadow, Tiwaz can reflect rigid moralism, performative sacrifice, broken promises, or an authority structure pretending to be justice. It may ask whether the oath still serves life.",
    reflectionPrompt:
      "What principle am I serving, and who is protected by my commitment?",
    culturalNote:
      "Tiwaz has been co-opted in extremist contexts. SIGILVEIN rejects supremacist uses and frames the glyph as accountable, inclusive justice.",
    uiIcon: "icon-rune-tiwaz",
    colorToken: "veinRed",
    alt: "Rune Tiwaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-berkano",
    slug: "berkano",
    order: 18,
    aett: "tyr",
    runeName: "Berkano",
    unicodeGlyph: "ᛒ",
    transliteration: "B",
    literalMeaning: "birch / growth",
    coreKeywords: ["growth", "nurture", "renewal", "beginning", "care"],
    uprightKeywords: [
      "renewal",
      "gentle growth",
      "protection of beginnings",
      "healing conditions",
    ],
    shadowKeywords: ["stalled growth", "smothering care", "neglect", "fear of new life"],
    hadesWatchTitle: "The Greenhouse Node",
    hadesWatchSignal:
      "A birch sapling roots inside an abandoned checkpoint. The new world begins where the old machine forgot to look.",
    uprightMeaning:
      "Berkano may suggest growth, renewal, care, fertility in the broad creative sense, or protecting something young and becoming. It can reflect conditions that help a life, project, identity, or relationship take root.",
    shadowMeaning:
      "In shadow, Berkano can reflect neglect, smothering care, fear of beginning, or growth blocked by unsafe conditions. It may ask what the new thing needs before it can emerge.",
    reflectionPrompt:
      "What is trying to grow, and what conditions would let it become itself?",
    culturalNote:
      "Berkano is commonly connected with birch, growth, renewal, and nurture.",
    uiIcon: "icon-rune-berkano",
    colorToken: "underclinicGreen",
    alt: "Rune Berkano, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-ehwaz",
    slug: "ehwaz",
    order: 19,
    aett: "tyr",
    runeName: "Ehwaz",
    unicodeGlyph: "ᛖ",
    transliteration: "E",
    literalMeaning: "horse",
    coreKeywords: ["partnership", "movement", "trust", "cooperation", "momentum"],
    uprightKeywords: ["teamwork", "reliable movement", "trust", "shared direction"],
    shadowKeywords: ["mistrust", "misalignment", "dependency", "stalled partnership"],
    hadesWatchTitle: "The Trusted Mount Protocol",
    hadesWatchSignal:
      "Two systems sync across a bad connection. Movement becomes safer when trust is maintained, not assumed.",
    uprightMeaning:
      "Ehwaz may suggest partnership, trust, cooperative movement, or momentum created with another being, tool, team, or process. It can reflect the importance of reliable coordination.",
    shadowMeaning:
      "In shadow, Ehwaz can reflect mistrust, misalignment, dependency, or a partnership moving in different directions. It may invite a check on consent, pace, and shared purpose.",
    reflectionPrompt:
      "Where does trust create movement, and where does movement require a trust repair?",
    culturalNote:
      "Ehwaz is broadly associated with the horse, partnership, and movement.",
    uiIcon: "icon-rune-ehwaz",
    colorToken: "foundryBronze",
    alt: "Rune Ehwaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-mannaz",
    slug: "mannaz",
    order: 20,
    aett: "tyr",
    runeName: "Mannaz",
    unicodeGlyph: "ᛗ",
    transliteration: "M",
    literalMeaning: "human / humankind",
    coreKeywords: ["humanity", "self", "community", "social pattern", "identity"],
    uprightKeywords: ["self-knowledge", "community", "shared humanity", "mutual responsibility"],
    shadowKeywords: ["isolation", "social distortion", "shame", "loss of self in the group"],
    hadesWatchTitle: "The Operative Mirror",
    hadesWatchSignal:
      "The dossier glass reflects more than one face. No ghost goes uncounted because no self exists alone.",
    uprightMeaning:
      "Mannaz may suggest self-understanding, community, shared humanity, or the network of people shaping a situation. It can reflect the need to see both individual agency and collective context.",
    shadowMeaning:
      "In shadow, Mannaz can reflect isolation, shame, social pressure, groupthink, or losing yourself in someone else's map. It may ask where identity needs clearer boundaries and kinder connection.",
    reflectionPrompt:
      "Who am I inside this network, and where do I need both agency and support?",
    culturalNote:
      "Mannaz is commonly associated with the human being, self, and community.",
    uiIcon: "icon-rune-mannaz",
    colorToken: "boneRune",
    alt: "Rune Mannaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-laguz",
    slug: "laguz",
    order: 21,
    aett: "tyr",
    runeName: "Laguz",
    unicodeGlyph: "ᛚ",
    transliteration: "L",
    literalMeaning: "water / lake",
    coreKeywords: ["intuition", "emotion", "flow", "depth", "unconscious"],
    uprightKeywords: ["intuition", "emotional flow", "dream logic", "adaptive movement"],
    shadowKeywords: ["overwhelm", "avoidance", "emotional flooding", "unclear current"],
    hadesWatchTitle: "The Styx Current",
    hadesWatchSignal:
      "The river carries signals no satellite can read. What moves beneath speech still moves.",
    uprightMeaning:
      "Laguz may suggest intuition, emotion, flow, dreams, or adaptive movement through uncertainty. It can reflect a need to listen below the surface of logic.",
    shadowMeaning:
      "In shadow, Laguz can reflect overwhelm, avoidance, emotional flooding, or being pulled by currents you have not named. It may invite grounding before interpretation.",
    reflectionPrompt:
      "What feeling is moving beneath the obvious story, and how can I listen without drowning?",
    culturalNote:
      "Laguz is widely associated with water, flow, and intuitive depth.",
    uiIcon: "icon-rune-laguz",
    colorToken: "oracleViolet",
    alt: "Rune Laguz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-ingwaz",
    slug: "ingwaz",
    order: 22,
    aett: "tyr",
    runeName: "Ingwaz",
    unicodeGlyph: "ᛜ",
    transliteration: "NG",
    literalMeaning: "Ing / seed / potential",
    coreKeywords: [
      "potential",
      "gestation",
      "contained energy",
      "inner growth",
      "completion before release",
    ],
    uprightKeywords: [
      "stored potential",
      "inner development",
      "protected becoming",
      "quiet completion",
    ],
    shadowKeywords: [
      "blockage",
      "fear of release",
      "hidden stagnation",
      "pressure inside containment",
    ],
    hadesWatchTitle: "The Sealed Seed Core",
    hadesWatchSignal:
      "A seed glows inside the server vault. Not every power should be deployed before it has roots.",
    uprightMeaning:
      "Ingwaz may suggest potential held in reserve, gestation, inner growth, or the quiet completion that happens before emergence. It can reflect sacred containment.",
    shadowMeaning:
      "In shadow, Ingwaz can reflect blocked release, pressure building in secrecy, fear of becoming visible, or potential kept sealed too long. Because the glyph is often symmetrical, SIGILVEIN treats shadow as containment imbalance.",
    reflectionPrompt:
      "What is developing in private, and what would tell me it is ready to emerge?",
    culturalNote:
      "Ingwaz is commonly linked in modern systems with Ing, seed energy, potential, and fertility in a broad creative sense.",
    uiIcon: "icon-rune-ingwaz",
    colorToken: "foundryBronze",
    alt: "Rune Ingwaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-dagaz",
    slug: "dagaz",
    order: 23,
    aett: "tyr",
    runeName: "Dagaz",
    unicodeGlyph: "ᛞ",
    transliteration: "D",
    literalMeaning: "day / dawn",
    coreKeywords: ["breakthrough", "awakening", "transition", "clarity", "threshold"],
    uprightKeywords: ["dawn", "breakthrough", "perspective shift", "transformation", "opening"],
    shadowKeywords: ["delayed awakening", "fear of change", "false dawn", "liminal confusion"],
    hadesWatchTitle: "The Dawn Breach",
    hadesWatchSignal:
      "The bunker door opens at sunrise. The underworld does not worship darkness; it survived long enough to find the day.",
    uprightMeaning:
      "Dagaz may suggest breakthrough, awakening, dawn, or a meaningful shift in perspective. It can reflect transition from one state of awareness into another.",
    shadowMeaning:
      "In shadow, Dagaz can reflect fear of change, false dawn, disorientation between phases, or resisting the clarity that is arriving. Since the rune is often non-reversible, SIGILVEIN frames shadow as threshold confusion.",
    reflectionPrompt:
      "What new day is trying to enter, and what part of me is still guarding the night?",
    culturalNote:
      "Dagaz is commonly associated with day, dawn, and transformation.",
    uiIcon: "icon-rune-dagaz",
    colorToken: "boneRune",
    alt: "Rune Dagaz, SIGILVEIN glyph icon",
  },
  {
    id: "sigilvein-rune-othala",
    slug: "othala",
    order: 24,
    aett: "tyr",
    runeName: "Othala",
    unicodeGlyph: "ᛟ",
    transliteration: "O",
    literalMeaning: "inheritance / estate / ancestral home",
    coreKeywords: ["inheritance", "home", "legacy", "belonging", "ancestral pattern"],
    uprightKeywords: ["roots", "belonging", "inherited resources", "legacy repair", "safe home"],
    shadowKeywords: [
      "exclusion",
      "inherited harm",
      "nostalgia trap",
      "gatekeeping",
      "property over people",
    ],
    hadesWatchTitle: "The Reclaimed Archive",
    hadesWatchSignal:
      "The Dead Index returns a deed with names restored. Inheritance is not purity; it is responsibility to what came before and what comes next.",
    uprightMeaning:
      "Othala may suggest inheritance, home, roots, legacy, or the patterns passed down through family, community, culture, and memory. It can reflect belonging that becomes ethical when it makes room for the living.",
    shadowMeaning:
      "In shadow, Othala can reflect exclusion, inherited harm, gatekeeping, nostalgia, or treating land, family, tradition, or history as ownership over other people. It may ask what legacy needs repair rather than worship.",
    reflectionPrompt:
      "What have I inherited, and what part of that inheritance needs protection, repair, refusal, or release?",
    culturalNote:
      "Othala/Odal has been misused by Nazis and white supremacists. SIGILVEIN rejects those uses completely and frames the glyph through inclusive, accountable legacy and repair.",
    uiIcon: "icon-rune-othala",
    colorToken: "foundryBronze",
    alt: "Rune Othala, SIGILVEIN glyph icon",
  },
];

export const SIGILVEIN_RUNE_BY_SLUG: Record<string, SigilveinRune> = Object.fromEntries(
  SIGILVEIN_RUNES.map((rune) => [rune.slug, rune]),
);

export const SIGILVEIN_AETTS: SigilveinAettDefinition[] = [
  {
    slug: "freyja",
    label: "Freyja's Ætt",
    order: 1,
    runeSlugs: SIGILVEIN_RUNES.filter((rune) => rune.aett === "freyja").map(
      (rune) => rune.slug,
    ),
  },
  {
    slug: "heimdall",
    label: "Heimdall's Ætt",
    order: 2,
    runeSlugs: SIGILVEIN_RUNES.filter((rune) => rune.aett === "heimdall").map(
      (rune) => rune.slug,
    ),
  },
  {
    slug: "tyr",
    label: "Tyr's Ætt",
    order: 3,
    runeSlugs: SIGILVEIN_RUNES.filter((rune) => rune.aett === "tyr").map(
      (rune) => rune.slug,
    ),
  },
];
