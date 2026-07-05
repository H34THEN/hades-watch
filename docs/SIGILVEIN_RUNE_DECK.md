
# SIGILVEIN Rune Deck

> Suggested save path: `docs/arcane-tools/SIGILVEIN_RUNE_DECK.md`  
> Tool route target: `/arcane-tools/sigilvein`  
> Future reading route target: `/arcane-tools/sigilvein/reading`

```txt
The glyph is not the command.
The signal is not the cage.
The vein returns what is buried.
```

---

## 1. Purpose

**SIGILVEIN** is a Hades Watch Arcane Tool for symbolic rune readings, reflective journaling, educational rune exploration, and private myth-tech ritual prompts.

It translates the **24 traditional Elder Futhark rune names** and broadly recognized modern rune-reading associations into a Hades Watch interface language of underworld glyphs, terminal warnings, archive fragments, myth-tech inscriptions, signal veins, sigil scans, recovered patterns, private reflection prompts, and Oracular Circuit-compatible symbolic analysis.

SIGILVEIN is not prophecy. It is a mirror, a prompt engine, and a glyph archive. A SIGILVEIN reading may suggest patterns, tensions, shadows, resources, or thresholds worth reflecting on. It should never claim certainty, fate, diagnosis, command authority, or guaranteed prediction.

In Hades Watch terms, SIGILVEIN is a **rune scanner embedded in the Arcane Tools suite**: a quiet terminal shrine where an operative can cast glyphs into the dark, not to obey them, but to examine what the underworld returns.

---

## 2. Safety, Cultural, and Interpretation Guardrails

### 2.1 Symbolic Reflection Only

SIGILVEIN readings are for journaling, self-reflection, creative prompts, symbolic exploration, narrative design, emotional check-ins, tabletop / fiction inspiration, and educational overview of modern rune-reading associations.

SIGILVEIN readings are **not** guaranteed predictions, medical advice, legal advice, financial advice, mental health diagnosis, crisis intervention, replacement for professional support, or proof of fate, guilt, safety, danger, destiny, or obligation.

Use language like: “may suggest,” “can reflect,” “invites reflection,” “a possible shadow,” “this glyph asks,” “the signal may point toward,” “consider whether,” and “one way to read this is.”

Avoid language like: “this will happen,” “you must,” “the rune proves,” “fate says,” “the glyph commands,” “you are destined to,” “this confirms,” and “this guarantees.”

### 2.2 Cultural and Historical Humility

SIGILVEIN uses traditional Elder Futhark rune names and broadly recognized modern rune-reading meanings, but it should not claim exhaustive historical authority.

Implementation copy should state clearly:

> Runes were historical writing systems with complex regional and chronological variation. Modern rune readings are interpretive, symbolic, and contemporary spiritual/creative practices, not settled historical fact.

Use terms like “traditional name,” “commonly associated with,” “modern rune-reading association,” “symbolically read as,” and “for SIGILVEIN purposes.”

Do **not** claim that modern divinatory meanings are historically certain, that one tradition owns all correct interpretation, or that rune casting works as a guaranteed supernatural mechanism.

### 2.3 Anti-Hate and Anti-Extremist Guardrail

SIGILVEIN rejects racist, supremacist, exclusionary, and extremist uses of runic symbols.

Some runic symbols and adjacent Norse/Germanic imagery have been misused by Nazis, neo-Nazis, white supremacists, and extremist movements. SIGILVEIN does not reproduce, endorse, decode, teach, sanitize, or amplify those meanings.

Implementation requirements:

- Do not include extremist interpretations, slogans, dog whistles, faction names, or ideology.
- Do not generate bindrunes or inscriptions intended to encode hate, supremacy, harassment, intimidation, or exclusion.
- Include a context note when displaying runes publicly: runes are not inherently hateful, but context matters.
- Support moderation for user-created rune names, spreads, notes, and shared readings.
- Avoid “purity,” “bloodline,” “racial destiny,” and similar framing.
- Treat every user as welcome unless they use the tool to promote harm.

SIGILVEIN’s stance:

```txt
No glyph belongs to hate.
No archive serves supremacy.
No ancient mark excuses modern cruelty.
```

### 2.4 Reversed / Merkstave Interpretation Guardrail

Some rune readers use reversed or “merkstave” meanings; others do not. Some rune glyphs are visually symmetrical and cannot be meaningfully reversed by shape.

SIGILVEIN should treat reversed/merkstave results as **optional shadow-orientation metadata**, not historical certainty and not “bad luck.”

> A shadow rune is not a curse. It may reflect blockage, hidden process, inversion, delay, misuse, imbalance, or a quieter lesson beneath the upright signal.

Do not frame reversed runes as doom, punishment, evil, or inevitable failure.

### 2.5 Crisis and Professional Support

If a reading touches distress, grief, danger, health, money, work, or relationships, the tool should encourage grounded, user-agency-centered reflection.

Example safety line:

> This reading can support reflection, but it is not a crisis tool or professional advice. If the situation involves immediate safety, health, legal, financial, or mental health concerns, seek appropriate real-world support.

---

## 3. Tool Voice and UI Theme

SIGILVEIN should sound Hades Watch-native: underworld cyberpunk, gothic but emotionally safe, poetic but clear, old-web occult terminal, hacker shrine inscription engine, Oracular Circuit-compatible, Black Clinic mindful, Daedalus Foundry artifact-aware, nonjudgmental, reflective, and calm under pressure.

The voice should feel like a terminal that learned tenderness in the underworld.

### Suggested UI Labels

| Plain Function | SIGILVEIN UI Label |
|---|---|
| Rune Deck | Glyph Archive |
| Draw Rune | Pull Glyph |
| Cast Runes | Open the Vein |
| Reading | Signal Return |
| Spread | Casting Pattern |
| Upright | Clear Signal |
| Reversed / Merkstave | Shadow Signal |
| Interpretation | Glyph Translation |
| Journal Prompt | Vein Question |
| Save Reading | Archive Signal |
| Reading History | Signal Ledger |
| Randomize | Let the Vein Choose |
| Manual Select | Hand-Carve Glyphs |
| Education Mode | Rune Index |
| Safety Notes | Grounding Protocol |
| Share | Export Fragment |
| Delete | Burn Fragment |
| Reset | Clear the Stone |

### Visual Direction

SIGILVEIN should look like black glass terminal, bone-white rune strokes, pomegranate red warning accents, violet Oracular Circuit signal haze, green Black Clinic grounding glow, weathered stone behind crisp digital UI, thin-line glyph geometry, and quiet animations.

Suggested palette:

| Token | Hex | Use |
|---|---:|---|
| `sigilBlack` | `#050508` | primary background |
| `deadIndexInk` | `#11131A` | panels / cards |
| `boneRune` | `#E8E1D1` | glyph strokes / text |
| `veinRed` | `#B1123A` | warnings / active cast |
| `oracleViolet` | `#9D4EDD` | Oracular Circuit glow |
| `underclinicGreen` | `#38F8A8` | grounding / safety |
| `foundryBronze` | `#B87333` | artifacts / spread lines |
| `staticWhite` | `#F1F7FF` | high-contrast text |

Animation guidance: subtle glyph flicker, slow terminal scanline, line-drawn spread reveal, optional “stone settling” animation after cast, no strobe effects, and full respect for `prefers-reduced-motion`.

Avoid: deterministic fortune-telling, combat magic, extremist rune shrine aesthetics, fearmongering, unreadable neon clutter, and any claim of medical/legal/financial/crisis authority.

---

## 4. Core Tool Data Schema

```ts
type SigilveinRuneOrientation = "upright" | "shadow";

type SigilveinRune = {
  id: string;
  slug: string;
  order: number;
  aett: "freyja" | "heimdall" | "tyr";
  runeName: string;
  alternateNames?: string[];
  unicodeGlyph?: string;
  transliteration?: string;
  literalMeaning?: string;
  coreKeywords: string[];
  uprightKeywords: string[];
  shadowKeywords: string[];
  hadesWatchTitle: string;
  hadesWatchSignal: string;
  uprightMeaning: string;
  shadowMeaning: string;
  reflectionPrompt: string;
  culturalNote?: string;
  uiIcon?: string;
  colorToken?: string;
};

type SigilveinSpreadPosition = {
  id: string;
  label: string;
  order: number;
  meaning: string;
  uiPlacement?: { x: number; y: number; rotation?: number };
};

type SigilveinSpread = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  runeCount: number;
  purpose: string;
  positions: SigilveinSpreadPosition[];
  safetyNote?: string;
  recommendedFor: string[];
  uiIcon?: string;
};

type SigilveinCastRune = {
  runeId: string;
  orientation: SigilveinRuneOrientation;
  positionId: string;
  order: number;
};

type SigilveinReading = {
  id: string;
  userId?: string;
  spreadId: string;
  question?: string;
  intention?: string;
  castRunes: SigilveinCastRune[];
  summary?: string;
  journalNotes?: string;
  tags?: string[];
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
};

type SigilveinSettings = {
  allowShadowRunes: boolean;
  showCulturalNotes: boolean;
  showPronunciationHints: boolean;
  reducedMysticismMode: boolean;
  safetyRemindersEnabled: boolean;
  defaultSpreadSlug: string;
};
```

### Suggested Prisma Models

```prisma
model SigilveinRune {
  id               String   @id @default(cuid())
  slug             String   @unique
  order            Int
  aett             String
  runeName         String
  alternateNames   Json?
  unicodeGlyph     String?
  transliteration  String?
  literalMeaning   String?
  coreKeywords     Json
  uprightKeywords  Json
  shadowKeywords   Json
  hadesWatchTitle  String
  hadesWatchSignal String   @db.Text
  uprightMeaning   String   @db.Text
  shadowMeaning    String   @db.Text
  reflectionPrompt String   @db.Text
  culturalNote     String?  @db.Text
  uiIcon           String?
  colorToken       String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model SigilveinSpread {
  id             String   @id @default(cuid())
  slug           String   @unique
  title          String
  subtitle       String?
  runeCount      Int
  purpose        String   @db.Text
  positions      Json
  safetyNote     String?  @db.Text
  recommendedFor Json
  uiIcon         String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}

model SigilveinReading {
  id           String   @id @default(cuid())
  userId       String?
  spreadSlug   String
  question     String?  @db.Text
  intention    String?  @db.Text
  castRunes    Json
  summary      String?  @db.Text
  journalNotes String?  @db.Text
  tags         Json?
  isPrivate    Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId])
  @@index([spreadSlug])
}
```

---

## 5. Rune Orientation System

SIGILVEIN should support two orientation modes:

- **Clear Signal:** the rune is interpreted through its direct, constructive, or visible meaning.
- **Shadow Signal:** the rune is interpreted through blockage, inversion, delay, misuse, hidden process, overwhelm, distortion, or a lesson not yet integrated.

Implementation note:

```txt
Some runes are visually symmetrical. SIGILVEIN's Shadow Signal is an interpretive mode, not a claim that every glyph has a historically fixed reversed form.
```

Default setting:

```ts
allowShadowRunes: true
```

User option: `Disable Shadow Signals`.

---

## 6. Elder Futhark Rune Catalog

The rune order below follows the common 24-rune Elder Futhark sequence divided into three ættir of eight runes each. SIGILVEIN uses modern symbolic reading associations and original Hades Watch translations.


### 01 — Fehu

**Rune:** ᚠ  
**Slug:** `fehu`  
**Aett:** Freyja  
**Transliteration:** F  
**Literal / Traditional Association:** cattle / movable wealth  
**SIGILVEIN Title:** **The Pomegranate Ledger**  
**Core Keywords:** resources, value, exchange, stewardship, abundance  
**Clear Signal Keywords:** earned resources, practical support, circulation, care with value  
**Shadow Signal Keywords:** hoarding, scarcity fear, unstable gain, being owned by what you own  
**Hades Watch Signal:** The Dead Index opens a red account. Not all wealth is coin; some is food, time, medicine, shelter, trust, and access.  
**Clear Signal Meaning:** Fehu may suggest resources entering motion. It can reflect practical support, income, supplies, generosity, or the need to treat value as something that circulates rather than fossilizes. In Hades Watch language, this glyph asks what keeps the cell alive.  
**Shadow Signal Meaning:** In shadow, Fehu can reflect fear around scarcity, clinging to status, exploitative exchange, or confusing survival resources with self-worth. It may invite a check on what is being hoarded, extracted, or priced too high.  
**Reflection Prompt:** What resource do I need to steward more wisely, and what resource am I afraid to let move?  
**Arcane Tool Note:** Render as a glowing red ledger seed beside a fractured cattle-horn glyph.  
**Cultural Note:** Modern rune readers often associate Fehu with wealth or cattle; SIGILVEIN treats this as symbolic resource flow, not a guaranteed financial sign.


### 02 — Uruz

**Rune:** ᚢ  
**Slug:** `uruz`  
**Aett:** Freyja  
**Transliteration:** U  
**Literal / Traditional Association:** aurochs / wild strength  
**SIGILVEIN Title:** **The Black Clinic Pulse**  
**Core Keywords:** vitality, endurance, raw power, resilience, embodiment  
**Clear Signal Keywords:** strength, recovery, stamina, instinct, embodied courage  
**Shadow Signal Keywords:** depletion, force without care, stubbornness, ignoring the body  
**Hades Watch Signal:** A pulse returns under the concrete. The body is not a machine part. The living system speaks first.  
**Clear Signal Meaning:** Uruz may suggest renewed vitality, embodied strength, survival power, or the ability to keep going without becoming cruel to yourself. It can reflect a need to listen to instinct, stamina, and recovery rhythms.  
**Shadow Signal Meaning:** In shadow, Uruz can reflect burnout, overexertion, brute force, or mistaking toughness for wellness. It may ask whether strength is being used to protect life or to override warning signals.  
**Reflection Prompt:** Where is my body asking for strength, and where is it asking for repair?  
**Arcane Tool Note:** Render with Black Clinic ECG lines passing through a dark horn-shaped glyph.  
**Cultural Note:** Modern associations with the aurochs often emphasize vitality and untamed strength.


### 03 — Thurisaz

**Rune:** ᚦ  
**Slug:** `thurisaz`  
**Aett:** Freyja  
**Transliteration:** TH  
**Literal / Traditional Association:** thorn / giant  
**SIGILVEIN Title:** **The Thorn Firewall**  
**Core Keywords:** defense, threshold, friction, reactive force, disruption  
**Clear Signal Keywords:** boundaries, protection, necessary pause, defensive awareness  
**Shadow Signal Keywords:** escalation, impulsive reaction, harm through defensiveness, unresolved anger  
**Hades Watch Signal:** A thorn grows in the access port. Not every blocked gate is an enemy; some are protecting the wound behind it.  
**Clear Signal Meaning:** Thurisaz may suggest a threshold where caution, boundaries, and defensive awareness matter. It can reflect a useful pause before action, a need to check motives, or the presence of friction that reveals what needs protection.  
**Shadow Signal Meaning:** In shadow, Thurisaz can reflect reactivity, escalation, rage loops, or a boundary that has become a weapon against connection. It invites reflection before striking, posting, deciding, or closing the gate.  
**Reflection Prompt:** What boundary is protective, and what reaction might be trying to become a wound with teeth?  
**Arcane Tool Note:** Render as a firewall spike with faint warning text: `PAUSE BEFORE BREACH`.  
**Cultural Note:** Thurisaz has varied interpretive associations; SIGILVEIN frames it as symbolic friction and threshold defense, not an instruction to attack.


### 04 — Ansuz

**Rune:** ᚨ  
**Slug:** `ansuz`  
**Aett:** Freyja  
**Transliteration:** A  
**Literal / Traditional Association:** god / ancestral voice / mouth  
**SIGILVEIN Title:** **The Oracle Mouth**  
**Core Keywords:** communication, message, wisdom, signal, inspiration  
**Clear Signal Keywords:** clear speech, received message, learning, wise counsel  
**Shadow Signal Keywords:** distortion, manipulation, silence, misread signal, empty authority  
**Hades Watch Signal:** The Oracular Circuit catches a voice inside the static. Not every broadcast is prophecy; not every silence is absence.  
**Clear Signal Meaning:** Ansuz may suggest communication, insight, study, conversation, or a message that deserves careful listening. It can reflect a moment where language becomes a bridge, instruction, or transmission.  
**Shadow Signal Meaning:** In shadow, Ansuz can reflect misinformation, miscommunication, performative wisdom, or difficulty trusting your own voice. It may invite source-checking and quieter listening before response.  
**Reflection Prompt:** What message am I receiving, and what source deserves verification?  
**Arcane Tool Note:** Render with a broken oracle-mouth icon speaking in waveform glyphs.  
**Cultural Note:** Modern readers often connect Ansuz to divine/ancestral speech or communication; SIGILVEIN translates this into signal literacy.


### 05 — Raidho

**Rune:** ᚱ  
**Slug:** `raidho`  
**Aett:** Freyja  
**Transliteration:** R  
**Literal / Traditional Association:** ride / journey / road  
**SIGILVEIN Title:** **The Underrail Route**  
**Core Keywords:** journey, rhythm, movement, right order, route  
**Clear Signal Keywords:** aligned movement, travel, process, timing, ritual order  
**Shadow Signal Keywords:** stalled path, wrong rhythm, forced route, drifting without intention  
**Hades Watch Signal:** The underrail map redraws itself. The route is not just where you go; it is how you move through the dark.  
**Clear Signal Meaning:** Raidho may suggest movement, travel, process, rhythm, or choosing a path with intention. It can reflect alignment between action and direction.  
**Shadow Signal Meaning:** In shadow, Raidho can reflect delays, disorientation, a forced path, or movement without meaning. It may ask whether the current route still serves the destination.  
**Reflection Prompt:** What route am I on, and what rhythm would make the journey more honest?  
**Arcane Tool Note:** Render as a subway-line rune with blinking station nodes.  
**Cultural Note:** Raidho is commonly associated with riding, travel, and ordered movement.


### 06 — Kenaz

**Rune:** ᚲ  
**Slug:** `kenaz`  
**Aett:** Freyja  
**Transliteration:** K  
**Literal / Traditional Association:** torch / illumination  
**SIGILVEIN Title:** **The Foundry Torch**  
**Core Keywords:** illumination, craft, skill, revelation, making  
**Clear Signal Keywords:** insight, creativity, technical skill, learning, useful fire  
**Shadow Signal Keywords:** burnout, false illumination, hidden wound, misuse of knowledge  
**Hades Watch Signal:** A torch lights the workbench. What it reveals can be repaired, but first it must be seen.  
**Clear Signal Meaning:** Kenaz may suggest insight, creativity, skill, study, repair, or a light brought to an unclear problem. It can reflect the Daedalus Foundry principle that knowledge becomes sacred when it helps something survive.  
**Shadow Signal Meaning:** In shadow, Kenaz can reflect burnout, painful exposure, false certainty, or knowledge used without care. It may ask whether the torch is illuminating or scorching.  
**Reflection Prompt:** What needs light, and what kind of light would be gentle enough to reveal it?  
**Arcane Tool Note:** Render as a bronze torch made of circuitry and schematic flame.  
**Cultural Note:** Kenaz has more than one traditional association; SIGILVEIN emphasizes its common modern reading as torch and creative illumination.


### 07 — Gebo

**Rune:** ᚷ  
**Slug:** `gebo`  
**Aett:** Freyja  
**Transliteration:** G  
**Literal / Traditional Association:** gift  
**SIGILVEIN Title:** **The Mutual Aid Cross**  
**Core Keywords:** gift, exchange, reciprocity, partnership, obligation  
**Clear Signal Keywords:** mutual support, generosity, balance, honorable exchange  
**Shadow Signal Keywords:** imbalance, strings attached, debt of affection, unequal giving  
**Hades Watch Signal:** Two hands meet over the breach. A gift is clean only when no chain is hidden inside it.  
**Clear Signal Meaning:** Gebo may suggest reciprocity, partnership, gifting, mutual aid, or the sacred balance of giving and receiving. It can reflect a bond strengthened through fair exchange.  
**Shadow Signal Meaning:** In shadow, Gebo can reflect obligation disguised as kindness, overgiving, underreceiving, or transactional care. Because the glyph is visually symmetrical, SIGILVEIN treats its shadow as relational imbalance rather than a literal reversal.  
**Reflection Prompt:** Where is exchange nourishing, and where has a gift become a hidden leash?  
**Arcane Tool Note:** Render as crossed signal lines forming an X over a pomegranate seed.  
**Cultural Note:** Gebo is often read as gift or exchange; SIGILVEIN keeps this as relational reciprocity.


### 08 — Wunjo

**Rune:** ᚹ  
**Slug:** `wunjo`  
**Aett:** Freyja  
**Transliteration:** W / V  
**Literal / Traditional Association:** joy  
**SIGILVEIN Title:** **The Styx Riot Smile**  
**Core Keywords:** joy, harmony, belonging, morale, delight  
**Clear Signal Keywords:** shared joy, belonging, relief, morale, small victory  
**Shadow Signal Keywords:** alienation, forced cheer, fragile harmony, joy deferred  
**Hades Watch Signal:** The Styx Rats laugh in the tunnel, and the whole grid remembers it still has a heart.  
**Clear Signal Meaning:** Wunjo may suggest joy, harmony, relief, fellowship, or morale returning after strain. It can reflect the rebellious importance of delight that does not deny pain.  
**Shadow Signal Meaning:** In shadow, Wunjo can reflect disconnection, loneliness, forced positivity, or happiness postponed until impossible conditions are met. It may ask where joy has been exiled.  
**Reflection Prompt:** What form of joy would be honest, sustainable, and not rented from the machine?  
**Arcane Tool Note:** Render as a glitch-smile rune stamped onto a black terminal card.  
**Cultural Note:** Wunjo is broadly associated with joy or pleasure in modern rune-reading systems.


### 09 — Hagalaz

**Rune:** ᚺ  
**Slug:** `hagalaz`  
**Aett:** Heimdall  
**Transliteration:** H  
**Literal / Traditional Association:** hail  
**SIGILVEIN Title:** **The Glass Storm**  
**Core Keywords:** disruption, weather, crisis pattern, cleansing break, impact  
**Clear Signal Keywords:** unavoidable disruption, pattern break, adaptation, release of brittle structures  
**Shadow Signal Keywords:** chaos fixation, fear of change, repeated damage, refusal to shelter  
**Hades Watch Signal:** Hail hits the neon roof. The fragile system shatters first; what survives tells the truth.  
**Clear Signal Meaning:** Hagalaz may suggest disruption, sudden change, environmental pressure, or a storm that interrupts false stability. It can reflect a need to adapt rather than pretend the weather is not happening.  
**Shadow Signal Meaning:** In shadow, Hagalaz can reflect chaos loops, catastrophizing, or repeated exposure without protection. It may invite shelter, grounding, and attention to what can be stabilized.  
**Reflection Prompt:** What is breaking because it was brittle, and what needs shelter while the storm passes?  
**Arcane Tool Note:** Render as pixel-hail striking a glass panel over the rune.  
**Cultural Note:** Hagalaz is commonly linked with hail and disruptive natural force; SIGILVEIN avoids presenting it as inevitable disaster.


### 10 — Nauthiz

**Rune:** ᚾ  
**Slug:** `nauthiz`  
**Aett:** Heimdall  
**Transliteration:** N  
**Literal / Traditional Association:** need / constraint  
**SIGILVEIN Title:** **The Red Constraint**  
**Core Keywords:** need, pressure, necessity, scarcity, friction  
**Clear Signal Keywords:** honest need, discipline, survival priority, useful constraint  
**Shadow Signal Keywords:** deprivation, shame around need, compulsion, scarcity trap  
**Hades Watch Signal:** A red warning light refuses to turn off. The system is not asking for perfection; it is asking what must be kept alive first.  
**Clear Signal Meaning:** Nauthiz may suggest necessity, discipline, survival priorities, or constraint that clarifies what matters. It can reflect the moment where needs must be named without shame.  
**Shadow Signal Meaning:** In shadow, Nauthiz can reflect deprivation, resentment, coercion, scarcity panic, or confusing need with punishment. It may ask where pressure needs support rather than blame.  
**Reflection Prompt:** What need have I been minimizing, and what support would make it less dangerous to name?  
**Arcane Tool Note:** Render as a red constraint beam crossing a diagnostic grid.  
**Cultural Note:** Nauthiz is often associated with need, necessity, or constraint.


### 11 — Isa

**Rune:** ᛁ  
**Slug:** `isa`  
**Aett:** Heimdall  
**Transliteration:** I  
**Literal / Traditional Association:** ice  
**SIGILVEIN Title:** **The Frozen Cursor**  
**Core Keywords:** stillness, pause, suspension, preservation, focus  
**Clear Signal Keywords:** pause, patience, containment, clarity through stillness  
**Shadow Signal Keywords:** stagnation, isolation, emotional freezing, delay without purpose  
**Hades Watch Signal:** The terminal cursor stops blinking. Nothing is deleted. The system is waiting for heat, not panic.  
**Clear Signal Meaning:** Isa may suggest stillness, suspension, preservation, or a necessary pause. It can reflect a time to focus, wait, cool the system, and avoid forcing movement.  
**Shadow Signal Meaning:** In shadow, Isa can reflect stagnation, numbness, isolation, or refusal to thaw. Because the glyph is visually symmetrical, SIGILVEIN treats its shadow as an energetic freeze rather than a literal reversal.  
**Reflection Prompt:** What pause is protecting me, and what freeze is keeping me from returning?  
**Arcane Tool Note:** Render as a single vertical cursor-line locked in frost.  
**Cultural Note:** Isa is broadly associated with ice, stillness, and delay.


### 12 — Jera

**Rune:** ᛃ  
**Slug:** `jera`  
**Aett:** Heimdall  
**Transliteration:** J / Y  
**Literal / Traditional Association:** year / harvest  
**SIGILVEIN Title:** **The Harvest Loop**  
**Core Keywords:** cycle, harvest, timing, return, season  
**Clear Signal Keywords:** earned results, right timing, seasonal growth, cycle completion  
**Shadow Signal Keywords:** impatience, missed season, repetitive loop, delayed harvest  
**Hades Watch Signal:** The archive tags the season. Nothing ripens because it is watched; it ripens because the conditions held.  
**Clear Signal Meaning:** Jera may suggest harvest, timing, cyclical progress, or results emerging from sustained conditions. It can reflect patience with processes that cannot be rushed.  
**Shadow Signal Meaning:** In shadow, Jera can reflect impatience, repetitive cycles, poor timing, or frustration when results are not immediate. Since Jera is often treated as non-reversible, SIGILVEIN frames shadow as seasonal imbalance.  
**Reflection Prompt:** What am I cultivating, and what season am I trying to force?  
**Arcane Tool Note:** Render as a rotating crop-cycle icon in pomegranate red and bronze.  
**Cultural Note:** Jera is widely associated with year, harvest, and cyclical return.


### 13 — Eihwaz

**Rune:** ᛇ  
**Slug:** `eihwaz`  
**Aett:** Heimdall  
**Transliteration:** EI / Ï  
**Literal / Traditional Association:** yew tree  
**SIGILVEIN Title:** **The Yew Firewall**  
**Core Keywords:** endurance, death-life threshold, resilience, spine, initiation  
**Clear Signal Keywords:** deep endurance, transformation, liminal strength, rooted protection  
**Shadow Signal Keywords:** fear of transition, rigidity, death-fixation, resistance to change  
**Hades Watch Signal:** A yew root wraps the old server. The living archive survives by learning the shape of endings.  
**Clear Signal Meaning:** Eihwaz may suggest endurance through transformation, a threshold between old and new, or rooted protection during deep change. It can reflect resilience that is quiet, long-lived, and not performative.  
**Shadow Signal Meaning:** In shadow, Eihwaz can reflect rigidity, fear of endings, fixation on loss, or refusal to cross a necessary threshold. It may ask what needs to be honored before change can proceed.  
**Reflection Prompt:** What ending am I resisting, and what root is already helping me survive it?  
**Arcane Tool Note:** Render as a dark yew-root circuit around an underworld server stack.  
**Cultural Note:** Eihwaz is commonly connected with the yew and liminal endurance in modern interpretations.


### 14 — Perthro

**Rune:** ᛈ  
**Slug:** `perthro`  
**Aett:** Heimdall  
**Transliteration:** P  
**Literal / Traditional Association:** lot cup / hidden chance; uncertain  
**SIGILVEIN Title:** **The Sealed Randomizer**  
**Core Keywords:** mystery, chance, hidden pattern, unknown, emergence  
**Clear Signal Keywords:** mystery, possibility, hidden variables, sacred uncertainty  
**Shadow Signal Keywords:** gambling with meaning, secrecy, avoidance, obsession with signs  
**Hades Watch Signal:** A sealed cup rattles in the dark. The Oracular Circuit refuses to show the whole algorithm.  
**Clear Signal Meaning:** Perthro may suggest mystery, hidden factors, chance, or a pattern not yet visible. It can reflect humility before uncertainty and curiosity without control.  
**Shadow Signal Meaning:** In shadow, Perthro can reflect secrecy, projection, sign-chasing, or treating uncertainty like a slot machine. It may invite grounding and honesty about what is not known.  
**Reflection Prompt:** What am I trying to know too soon, and what can I do without forcing certainty?  
**Arcane Tool Note:** Render as a locked dice-cup artifact with scanlines and unknown variables.  
**Cultural Note:** Perthro’s literal meaning is debated; SIGILVEIN uses common modern associations with lots, chance, and hidden mystery.


### 15 — Algiz

**Rune:** ᛉ  
**Slug:** `algiz`  
**Aett:** Heimdall  
**Transliteration:** Z / final R in some systems  
**Literal / Traditional Association:** elk / protection; sometimes sedge  
**SIGILVEIN Title:** **The Raised Antenna**  
**Core Keywords:** protection, alertness, sanctuary, boundary, guardian signal  
**Clear Signal Keywords:** protection, guidance, alert intuition, safe perimeter, sacred attention  
**Shadow Signal Keywords:** hypervigilance, false safety, breached boundary, fear posture  
**Hades Watch Signal:** An antenna rises from the underclinic roof. Protection begins when the signal is noticed early.  
**Clear Signal Meaning:** Algiz may suggest protection, alertness, sanctuary, or a boundary that helps life continue. It can reflect intuition that says to slow down, check access, or protect the vulnerable.  
**Shadow Signal Meaning:** In shadow, Algiz can reflect hypervigilance, fear disguised as wisdom, weakened boundaries, or trusting a false shield. It may ask what safety actually means in the current situation.  
**Reflection Prompt:** What protection is real, and what protection is only a comforting interface?  
**Arcane Tool Note:** Render as a guardian antenna with green safety glow.  
**Cultural Note:** Algiz/Elhaz has been misused in extremist contexts. SIGILVEIN rejects that misuse and reads this glyph only through protective, inclusive, anti-hate symbolism.


### 16 — Sowilo

**Rune:** ᛊ  
**Slug:** `sowilo`  
**Aett:** Heimdall  
**Transliteration:** S  
**Literal / Traditional Association:** sun  
**SIGILVEIN Title:** **The Sun Through Concrete**  
**Core Keywords:** clarity, success, vitality, illumination, wholeness  
**Clear Signal Keywords:** breakthrough, confidence, solar clarity, integrated energy  
**Shadow Signal Keywords:** burnout, ego glare, false triumph, overexposure  
**Hades Watch Signal:** Sunlight leaks through a crack in the bunker ceiling. Hope is not naive when it grows teeth and roots.  
**Clear Signal Meaning:** Sowilo may suggest clarity, vitality, breakthrough, confidence, or a moment when energy aligns. It can reflect hard-won sunlight after pressure.  
**Shadow Signal Meaning:** In shadow, Sowilo can reflect burnout, ego glare, overexposure, or mistaking brightness for truth. Since the rune is often treated as non-reversible, SIGILVEIN frames shadow as solar imbalance.  
**Reflection Prompt:** Where is the light clarifying my path, and where is brightness becoming pressure?  
**Arcane Tool Note:** Render as a solar crack across black concrete, animated softly.  
**Cultural Note:** Sowilo has also been appropriated in extremist contexts. SIGILVEIN refuses those meanings and keeps the glyph grounded in inclusive symbolism of light, clarity, and vitality.


### 17 — Tiwaz

**Rune:** ᛏ  
**Slug:** `tiwaz`  
**Aett:** Tyr  
**Transliteration:** T  
**Literal / Traditional Association:** Tyr / justice / oath  
**SIGILVEIN Title:** **The Broken Badge Oath**  
**Core Keywords:** justice, courage, oath, sacrifice, principle  
**Clear Signal Keywords:** integrity, disciplined courage, fair action, accountable commitment  
**Shadow Signal Keywords:** false martyrdom, rigid righteousness, injustice, broken oath  
**Hades Watch Signal:** A broken badge is placed on the altar. An oath is only sacred if it protects the living, not the institution.  
**Clear Signal Meaning:** Tiwaz may suggest integrity, justice, disciplined courage, or acting according to principle. It can reflect a need for accountability without cruelty.  
**Shadow Signal Meaning:** In shadow, Tiwaz can reflect rigid moralism, performative sacrifice, broken promises, or an authority structure pretending to be justice. It may ask whether the oath still serves life.  
**Reflection Prompt:** What principle am I serving, and who is protected by my commitment?  
**Arcane Tool Note:** Render as an upward oath-arrow piercing a cracked corporate badge.  
**Cultural Note:** Tiwaz has been co-opted in extremist contexts. SIGILVEIN rejects supremacist uses and frames the glyph as accountable, inclusive justice.


### 18 — Berkano

**Rune:** ᛒ  
**Slug:** `berkano`  
**Aett:** Tyr  
**Transliteration:** B  
**Literal / Traditional Association:** birch / growth  
**SIGILVEIN Title:** **The Greenhouse Node**  
**Core Keywords:** growth, nurture, renewal, beginning, care  
**Clear Signal Keywords:** renewal, gentle growth, protection of beginnings, healing conditions  
**Shadow Signal Keywords:** stalled growth, smothering care, neglect, fear of new life  
**Hades Watch Signal:** A birch sapling roots inside an abandoned checkpoint. The new world begins where the old machine forgot to look.  
**Clear Signal Meaning:** Berkano may suggest growth, renewal, care, fertility in the broad creative sense, or protecting something young and becoming. It can reflect conditions that help a life, project, identity, or relationship take root.  
**Shadow Signal Meaning:** In shadow, Berkano can reflect neglect, smothering care, fear of beginning, or growth blocked by unsafe conditions. It may ask what the new thing needs before it can emerge.  
**Reflection Prompt:** What is trying to grow, and what conditions would let it become itself?  
**Arcane Tool Note:** Render as a greenhouse sigil with green growth nodes on black glass.  
**Cultural Note:** Berkano is commonly connected with birch, growth, renewal, and nurture.


### 19 — Ehwaz

**Rune:** ᛖ  
**Slug:** `ehwaz`  
**Aett:** Tyr  
**Transliteration:** E  
**Literal / Traditional Association:** horse  
**SIGILVEIN Title:** **The Trusted Mount Protocol**  
**Core Keywords:** partnership, movement, trust, cooperation, momentum  
**Clear Signal Keywords:** teamwork, reliable movement, trust, shared direction  
**Shadow Signal Keywords:** mistrust, misalignment, dependency, stalled partnership  
**Hades Watch Signal:** Two systems sync across a bad connection. Movement becomes safer when trust is maintained, not assumed.  
**Clear Signal Meaning:** Ehwaz may suggest partnership, trust, cooperative movement, or momentum created with another being, tool, team, or process. It can reflect the importance of reliable coordination.  
**Shadow Signal Meaning:** In shadow, Ehwaz can reflect mistrust, misalignment, dependency, or a partnership moving in different directions. It may invite a check on consent, pace, and shared purpose.  
**Reflection Prompt:** Where does trust create movement, and where does movement require a trust repair?  
**Arcane Tool Note:** Render as twin linked nodes shaped like a horse-track route.  
**Cultural Note:** Ehwaz is broadly associated with the horse, partnership, and movement.


### 20 — Mannaz

**Rune:** ᛗ  
**Slug:** `mannaz`  
**Aett:** Tyr  
**Transliteration:** M  
**Literal / Traditional Association:** human / humankind  
**SIGILVEIN Title:** **The Operative Mirror**  
**Core Keywords:** humanity, self, community, social pattern, identity  
**Clear Signal Keywords:** self-knowledge, community, shared humanity, mutual responsibility  
**Shadow Signal Keywords:** isolation, social distortion, shame, loss of self in the group  
**Hades Watch Signal:** The dossier glass reflects more than one face. No ghost goes uncounted because no self exists alone.  
**Clear Signal Meaning:** Mannaz may suggest self-understanding, community, shared humanity, or the network of people shaping a situation. It can reflect the need to see both individual agency and collective context.  
**Shadow Signal Meaning:** In shadow, Mannaz can reflect isolation, shame, social pressure, groupthink, or losing yourself in someone else’s map. It may ask where identity needs clearer boundaries and kinder connection.  
**Reflection Prompt:** Who am I inside this network, and where do I need both agency and support?  
**Arcane Tool Note:** Render as a mirrored dossier icon with multiple faint silhouettes.  
**Cultural Note:** Mannaz is commonly associated with the human being, self, and community.


### 21 — Laguz

**Rune:** ᛚ  
**Slug:** `laguz`  
**Aett:** Tyr  
**Transliteration:** L  
**Literal / Traditional Association:** water / lake  
**SIGILVEIN Title:** **The Styx Current**  
**Core Keywords:** intuition, emotion, flow, depth, unconscious  
**Clear Signal Keywords:** intuition, emotional flow, dream logic, adaptive movement  
**Shadow Signal Keywords:** overwhelm, avoidance, emotional flooding, unclear current  
**Hades Watch Signal:** The river carries signals no satellite can read. What moves beneath speech still moves.  
**Clear Signal Meaning:** Laguz may suggest intuition, emotion, flow, dreams, or adaptive movement through uncertainty. It can reflect a need to listen below the surface of logic.  
**Shadow Signal Meaning:** In shadow, Laguz can reflect overwhelm, avoidance, emotional flooding, or being pulled by currents you have not named. It may invite grounding before interpretation.  
**Reflection Prompt:** What feeling is moving beneath the obvious story, and how can I listen without drowning?  
**Arcane Tool Note:** Render as a dark river waveform with faint ferryman coins.  
**Cultural Note:** Laguz is widely associated with water, flow, and intuitive depth.


### 22 — Ingwaz

**Rune:** ᛜ  
**Slug:** `ingwaz`  
**Aett:** Tyr  
**Transliteration:** NG  
**Literal / Traditional Association:** Ing / seed / potential  
**SIGILVEIN Title:** **The Sealed Seed Core**  
**Core Keywords:** potential, gestation, contained energy, inner growth, completion before release  
**Clear Signal Keywords:** stored potential, inner development, protected becoming, quiet completion  
**Shadow Signal Keywords:** blockage, fear of release, hidden stagnation, pressure inside containment  
**Hades Watch Signal:** A seed glows inside the server vault. Not every power should be deployed before it has roots.  
**Clear Signal Meaning:** Ingwaz may suggest potential held in reserve, gestation, inner growth, or the quiet completion that happens before emergence. It can reflect sacred containment.  
**Shadow Signal Meaning:** In shadow, Ingwaz can reflect blocked release, pressure building in secrecy, fear of becoming visible, or potential kept sealed too long. Because the glyph is often symmetrical, SIGILVEIN treats shadow as containment imbalance.  
**Reflection Prompt:** What is developing in private, and what would tell me it is ready to emerge?  
**Arcane Tool Note:** Render as a sealed glowing seed inside a vault diamond.  
**Cultural Note:** Ingwaz is commonly linked in modern systems with Ing, seed energy, potential, and fertility in a broad creative sense.


### 23 — Dagaz

**Rune:** ᛞ  
**Slug:** `dagaz`  
**Aett:** Tyr  
**Transliteration:** D  
**Literal / Traditional Association:** day / dawn  
**SIGILVEIN Title:** **The Dawn Breach**  
**Core Keywords:** breakthrough, awakening, transition, clarity, threshold  
**Clear Signal Keywords:** dawn, breakthrough, perspective shift, transformation, opening  
**Shadow Signal Keywords:** delayed awakening, fear of change, false dawn, liminal confusion  
**Hades Watch Signal:** The bunker door opens at sunrise. The underworld does not worship darkness; it survived long enough to find the day.  
**Clear Signal Meaning:** Dagaz may suggest breakthrough, awakening, dawn, or a meaningful shift in perspective. It can reflect transition from one state of awareness into another.  
**Shadow Signal Meaning:** In shadow, Dagaz can reflect fear of change, false dawn, disorientation between phases, or resisting the clarity that is arriving. Since the rune is often non-reversible, SIGILVEIN frames shadow as threshold confusion.  
**Reflection Prompt:** What new day is trying to enter, and what part of me is still guarding the night?  
**Arcane Tool Note:** Render as a sunrise doorway with soft gold-white terminal bloom.  
**Cultural Note:** Dagaz is commonly associated with day, dawn, and transformation.


### 24 — Othala

**Rune:** ᛟ  
**Slug:** `othala`  
**Aett:** Tyr  
**Transliteration:** O  
**Literal / Traditional Association:** inheritance / estate / ancestral home  
**SIGILVEIN Title:** **The Reclaimed Archive**  
**Core Keywords:** inheritance, home, legacy, belonging, ancestral pattern  
**Clear Signal Keywords:** roots, belonging, inherited resources, legacy repair, safe home  
**Shadow Signal Keywords:** exclusion, inherited harm, nostalgia trap, gatekeeping, property over people  
**Hades Watch Signal:** The Dead Index returns a deed with names restored. Inheritance is not purity; it is responsibility to what came before and what comes next.  
**Clear Signal Meaning:** Othala may suggest inheritance, home, roots, legacy, or the patterns passed down through family, community, culture, and memory. It can reflect belonging that becomes ethical when it makes room for the living.  
**Shadow Signal Meaning:** In shadow, Othala can reflect exclusion, inherited harm, gatekeeping, nostalgia, or treating land, family, tradition, or history as ownership over other people. It may ask what legacy needs repair rather than worship.  
**Reflection Prompt:** What have I inherited, and what part of that inheritance needs protection, repair, refusal, or release?  
**Arcane Tool Note:** Render as a restored archive key inside a house-shaped glyph; include anti-hate context when public.  
**Cultural Note:** Othala/Odal has been misused by Nazis and white supremacists. SIGILVEIN rejects those uses completely and frames the glyph through inclusive, accountable legacy and repair.


---

## 7. Rune Spread / Casting Pattern Catalog

Each spread should be seedable and usable in the future reading UI.


### Single Glyph — The Signal Spark

**Slug:** `single-glyph`  
**Rune Count:** 1  
**Purpose:** Quick reflection, daily journaling, emotional check-in, writing prompt.

**Positions:**

1. **Current Signal** — What glyph may help frame the present moment?

**Safety Note:** One glyph is a prompt, not a verdict.


### Three Glyphs — The Underworld Thread

**Slug:** `underworld-thread`  
**Rune Count:** 3  
**Purpose:** Simple past / present / possible direction pattern.

**Positions:**

1. **Buried Root** — What prior pattern may be influencing the question?
2. **Active Signal** — What energy or tension is present now?
3. **Emerging Thread** — What possibility may be forming if agency remains engaged?

**Safety Note:** The third glyph is not a guaranteed future. It reflects a possible emerging thread.


### Norn Trace — The Wyrd Debug

**Slug:** `norn-trace`  
**Rune Count:** 3  
**Purpose:** Pattern reflection without deterministic fate language.

**Positions:**

1. **What Was Woven** — Conditions, history, or inheritance.
2. **What Is Being Woven** — Present choices and active threads.
3. **What Can Be Rewoven** — Agency, repair, adaptation, or refusal.

**Safety Note:** SIGILVEIN treats “wyrd” as pattern and consequence, not a cage.


### The Gate Check

**Slug:** `gate-check`  
**Rune Count:** 4  
**Purpose:** Decision reflection before entering a new situation.

**Positions:**

1. **The Gate** — What threshold is being approached?
2. **The Key** — What resource, skill, or support may help?
3. **The Guard** — What risk, boundary, or caution deserves respect?
4. **The Step** — What grounded next action may be considered?

**Safety Note:** The Step is a reflective prompt, not an instruction.


### Black Clinic Check-In

**Slug:** `black-clinic-check-in`  
**Rune Count:** 4  
**Purpose:** Gentle self-check for energy, care, support, and pressure.

**Positions:**

1. **Pulse** — What is alive and asking for attention?
2. **Wound** — What may be tender, strained, or under-supported?
3. **Medicine** — What support, rest, or care may help?
4. **Boundary** — What limit may protect recovery?

**Safety Note:** This spread is not medical or mental health advice and should not replace professional support.


### Oracular Circuit Pattern Scan

**Slug:** `oracular-pattern-scan`  
**Rune Count:** 5  
**Purpose:** Analyze a confusing signal or repeating pattern.

**Positions:**

1. **Input Signal** — What is being received?
2. **Noise Layer** — What may distort interpretation?
3. **Hidden Variable** — What factor may be underexamined?
4. **Verification Key** — What could help ground or check the signal?
5. **Possible Translation** — What meaning may become clearer after verification?

**Safety Note:** Pattern recognition can be useful, but not every coincidence is a message.


### Daedalus Diagnostic

**Slug:** `daedalus-diagnostic`  
**Rune Count:** 5  
**Purpose:** Project, tool, system, or creative build review.

**Positions:**

1. **Blueprint** — The core idea or design intention.
2. **Material** — Available resources or constraints.
3. **Fault Line** — A weakness, bottleneck, or hidden risk.
4. **Hidden Door** — A workaround, simplification, or escape route.
5. **Prototype Lesson** — What the next iteration may teach.

**Safety Note:** A diagnostic spread supports thinking; it does not replace professional review.


### Styx Rat Graffiti Pull

**Slug:** `styx-rat-graffiti-pull`  
**Rune Count:** 3  
**Purpose:** Creative disruption, morale, art prompt, humor after pressure.

**Positions:**

1. **The Wall** — What surface story is being imposed?
2. **The Tag** — What counter-signal wants to appear?
3. **The Laugh** — Where can joy, wit, or absurdity loosen fear?

**Safety Note:** Disruption here is symbolic, creative, and fictional.


### Dead Index Vein

**Slug:** `dead-index-vein`  
**Rune Count:** 6  
**Purpose:** Deep reflection on memory, grief, legacy, and recovery.

**Positions:**

1. **Name Under Dust** — What has been forgotten, minimized, or buried?
2. **Archive Scar** — What mark remains?
3. **Witness** — What can witness without erasing?
4. **Repair Thread** — What act of care or remembrance may help?
5. **Boundary Stone** — What should not be reopened without support?
6. **Returned Seed** — What meaning, value, or tenderness may return?

**Safety Note:** This spread can touch grief. Pause, ground, or seek support if it becomes too intense.


### The Five Cell Cross

**Slug:** `five-cell-cross`  
**Rune Count:** 5  
**Purpose:** Hades Watch faction-aligned reflection.

**Positions:**

1. **Asclepian Veil / Survival** — What needs care?
2. **Oracular Circuit / Signal** — What needs interpretation?
3. **Myrmidon Grinders / Force** — What needs protection or discipline?
4. **Daedalus Foundry / Invention** — What needs building or repairing?
5. **Styx Rats / Rupture** — What needs laughter, art, refusal, or release?

**Safety Note:** Faction overlays are symbolic role lenses, not personality diagnoses.


### Nine-Glyph Underwatch Grid

**Slug:** `underwatch-grid`  
**Rune Count:** 9  
**Purpose:** Large pattern scan for complex reflective questions.

**Positions:**

1. **Surface Mask** — What is visible or performed?
2. **Buried System** — What structure may be shaping events?
3. **Signal Leak** — What clue has slipped through?
4. **Wound Node** — What needs care or protection?
5. **Archive Core** — Central lesson or theme.
6. **Forge Node** — What can be built, repaired, or simplified?
7. **River Path** — Emotional current or intuitive motion.
8. **Gate Risk** — Caution, shadow, or ethical check.
9. **Sunbreak** — Possible integration, hope, or next reflection.

**Safety Note:** Use for journaling and symbolic synthesis, not as a definitive map of reality.


---

## 8. Reading Generation Logic

### 8.1 Cast Modes

SIGILVEIN should support three casting modes:

```ts
type SigilveinCastMode = "random" | "manual" | "daily_seeded";
```

**Random Cast**

- Randomly select runes without replacement.
- Randomly assign orientation if `allowShadowRunes` is enabled.
- Use randomness for gameplay/entertainment/reflection only, not gambling.
- Do not represent randomness as supernatural certainty.

**Manual Cast**

- User selects specific runes.
- User chooses orientation.
- Useful for study, journaling, custom ritual, or entering a physical rune cast.

**Daily Seeded Cast**

- Optional deterministic daily draw based on user ID + local date + spread slug.
- Helps users revisit the same “daily signal” without repeatedly rerolling until they like the answer.
- Must clearly state this is a design feature, not fate.

Example seed input:

```ts
const seedInput = `${userId}:${localDate}:sigilvein:${spreadSlug}`;
```

### 8.2 Orientation Probability

Default:

```ts
const SHADOW_PROBABILITY = 0.35;
```

| Mode | Shadow Probability |
|---|---:|
| Gentle | 0.20 |
| Standard | 0.35 |
| Deep Shadow | 0.50 |
| No Shadow | 0.00 |

UI copy:

> Shadow density changes how often the tool surfaces blockage or hidden-process interpretations. It does not make a reading more “negative” or more “true.”

### 8.3 Reading Summary Generation

A reading summary should:

1. acknowledge the question/intention if provided
2. name the spread
3. identify dominant themes across runes
4. mention repeated categories such as resource, body, boundary, signal, movement, care, mystery, legacy
5. include at least one agency-centered reflection
6. include a safety reminder if sensitive topics are detected

Preferred pattern:

```txt
This cast may be read as a pattern around [theme]. [Rune] in [position] suggests [soft interpretation]. The shadow signal of [Rune] may point toward [blockage]. A grounded next reflection could be: [question].
```

Avoid: “This means your future is...”, “The runes say you must...”, “Your partner will...”, “You are cursed...”, and “This confirms diagnosis...”.

---

## 9. Seed Data Index

Suggested files:

```txt
src/lib/arcane-tools/sigilvein/runes.ts
src/lib/arcane-tools/sigilvein/spreads.ts
prisma/seed-sigilvein.ts
```

### 9.1 Full Compact Rune Seed Table

| Order | Slug | Rune | Aett | Name | HW Title | Core Keywords | Icon |
|---:|---|---|---|---|---|---|---|
| 1 | `fehu` | ᚠ | Freyja | Fehu | The Pomegranate Ledger | resources, value, exchange, stewardship, abundance | `icon-rune-fehu` |
| 2 | `uruz` | ᚢ | Freyja | Uruz | The Black Clinic Pulse | vitality, endurance, raw power, resilience, embodiment | `icon-rune-uruz` |
| 3 | `thurisaz` | ᚦ | Freyja | Thurisaz | The Thorn Firewall | defense, threshold, friction, reactive force, disruption | `icon-rune-firewall` |
| 4 | `ansuz` | ᚨ | Freyja | Ansuz | The Oracle Mouth | communication, message, wisdom, signal, inspiration | `icon-rune-oracle-mouth` |
| 5 | `raidho` | ᚱ | Freyja | Raidho | The Underrail Route | journey, rhythm, movement, right order, route | `icon-rune-raidho` |
| 6 | `kenaz` | ᚲ | Freyja | Kenaz | The Foundry Torch | illumination, craft, skill, revelation, making | `icon-rune-kenaz` |
| 7 | `gebo` | ᚷ | Freyja | Gebo | The Mutual Aid Cross | gift, exchange, reciprocity, partnership, obligation | `icon-rune-gebo` |
| 8 | `wunjo` | ᚹ | Freyja | Wunjo | The Styx Riot Smile | joy, harmony, belonging, morale, delight | `icon-rune-wunjo` |
| 9 | `hagalaz` | ᚺ | Heimdall | Hagalaz | The Glass Storm | disruption, weather, crisis pattern, cleansing break, impact | `icon-rune-hagalaz` |
| 10 | `nauthiz` | ᚾ | Heimdall | Nauthiz | The Red Constraint | need, pressure, necessity, scarcity, friction | `icon-rune-nauthiz` |
| 11 | `isa` | ᛁ | Heimdall | Isa | The Frozen Cursor | stillness, pause, suspension, preservation, focus | `icon-rune-isa` |
| 12 | `jera` | ᛃ | Heimdall | Jera | The Harvest Loop | cycle, harvest, timing, return, season | `icon-rune-jera` |
| 13 | `eihwaz` | ᛇ | Heimdall | Eihwaz | The Yew Firewall | endurance, death-life threshold, resilience, spine, initiation | `icon-rune-eihwaz` |
| 14 | `perthro` | ᛈ | Heimdall | Perthro | The Sealed Randomizer | mystery, chance, hidden pattern, unknown, emergence | `icon-rune-perthro` |
| 15 | `algiz` | ᛉ | Heimdall | Algiz | The Raised Antenna | protection, alertness, sanctuary, boundary, guardian signal | `icon-rune-algiz` |
| 16 | `sowilo` | ᛊ | Heimdall | Sowilo | The Sun Through Concrete | clarity, success, vitality, illumination, wholeness | `icon-rune-sowilo` |
| 17 | `tiwaz` | ᛏ | Tyr | Tiwaz | The Broken Badge Oath | justice, courage, oath, sacrifice, principle | `icon-rune-tiwaz` |
| 18 | `berkano` | ᛒ | Tyr | Berkano | The Greenhouse Node | growth, nurture, renewal, beginning, care | `icon-rune-berkano` |
| 19 | `ehwaz` | ᛖ | Tyr | Ehwaz | The Trusted Mount Protocol | partnership, movement, trust, cooperation, momentum | `icon-rune-ehwaz` |
| 20 | `mannaz` | ᛗ | Tyr | Mannaz | The Operative Mirror | humanity, self, community, social pattern, identity | `icon-rune-mannaz` |
| 21 | `laguz` | ᛚ | Tyr | Laguz | The Styx Current | intuition, emotion, flow, depth, unconscious | `icon-rune-laguz` |
| 22 | `ingwaz` | ᛜ | Tyr | Ingwaz | The Sealed Seed Core | potential, gestation, contained energy, inner growth, completion before release | `icon-rune-ingwaz` |
| 23 | `dagaz` | ᛞ | Tyr | Dagaz | The Dawn Breach | breakthrough, awakening, transition, clarity, threshold | `icon-rune-dagaz` |
| 24 | `othala` | ᛟ | Tyr | Othala | The Reclaimed Archive | inheritance, home, legacy, belonging, ancestral pattern | `icon-rune-othala` |

### 9.2 Example TypeScript Seed Shape

```ts
export const SIGILVEIN_RUNES = [
  {
    slug: "fehu",
    order: 1,
    aett: "freyja",
    runeName: "Fehu",
    unicodeGlyph: "ᚠ",
    transliteration: "F",
    literalMeaning: "cattle / movable wealth",
    coreKeywords: ["resources", "value", "exchange", "stewardship", "abundance"],
    uprightKeywords: ["earned resources", "practical support", "circulation"],
    shadowKeywords: ["hoarding", "scarcity fear", "unstable gain"],
    hadesWatchTitle: "The Pomegranate Ledger",
    colorToken: "veinRed",
    uiIcon: "icon-rune-ledger"
  }
] as const;
```

### 9.3 Spread Seed Shape

```ts
export const SIGILVEIN_SPREADS = [
  {
    slug: "single-glyph",
    title: "Single Glyph",
    subtitle: "The Signal Spark",
    runeCount: 1,
    purpose: "Quick reflection, daily journaling, emotional check-in, or writing prompt.",
    recommendedFor: ["daily use", "beginners", "low-intensity reflection"],
    positions: [
      {
        id: "current-signal",
        label: "Current Signal",
        order: 1,
        meaning: "What glyph may help frame the present moment?",
        uiPlacement: { x: 50, y: 50 }
      }
    ],
    uiIcon: "icon-spread-single-glyph"
  }
] as const;
```

---

## 10. User Flow

### 10.1 Landing Page

Route:

```txt
/arcane-tools/sigilvein
```

Sections:

1. Tool intro
2. Safety / cultural guardrails
3. Choose reading mode
4. Choose spread
5. Optional question/intention
6. Open the Vein
7. Rune Index link
8. Saved Signal Ledger link

Landing copy:

```txt
SIGILVEIN is a private rune scanner for symbolic reflection.
It does not tell you what fate demands.
It helps you ask what the buried signal may be asking back.
```

### 10.2 Reading Flow

1. User selects spread.
2. User chooses `Random`, `Daily Seeded`, or `Manual`.
3. User may enter a question or intention.
4. User toggles Shadow Signals on/off.
5. User casts.
6. Tool animates spread placement.
7. User reads spread overview, per-position rune result, clear/shadow meaning, Hades Watch signal, reflection prompt, and summary.
8. User may save private reading.
9. User may add notes.
10. User may export text/Markdown.

### 10.3 Rune Index Flow

Route:

```txt
/arcane-tools/sigilvein/runes
```

Features: all 24 runes, search by name/keyword/Hades Watch title, filter by aett, clear/shadow meanings, cultural notes, and anti-hate reminder near context-sensitive glyphs.

### 10.4 Saved Signal Ledger

Route:

```txt
/arcane-tools/sigilvein/ledger
```

Features: saved readings, private by default, tags, date filters, spread filters, delete / burn fragment, and Markdown export.

Privacy guidance:

> Readings may contain personal notes. Keep saved readings private by default and never surface them publicly without explicit user action.

---

## 11. Result Rendering Template

Each rune result should render as:

```md
## [Position Label]

**Rune:** [Glyph] [Rune Name]  
**SIGILVEIN Title:** [Hades Watch Title]  
**Orientation:** [Clear Signal / Shadow Signal]  
**Core Keywords:** keyword, keyword, keyword

**Position Meaning:** [Spread position meaning]

**Glyph Translation:** [Upright or shadow meaning softened for position]

**Hades Watch Signal:** [Hades Watch Signal]

**Vein Question:** [Reflection Prompt]
```

Example:

```md
## The Guard

**Rune:** ᛉ Algiz  
**SIGILVEIN Title:** The Raised Antenna  
**Orientation:** Shadow Signal  
**Core Keywords:** protection, alertness, sanctuary

**Position Meaning:** What risk, boundary, or caution deserves respect?

**Glyph Translation:** Algiz in shadow may suggest that protection is present as a concern, but the current shield may need checking. This can reflect hypervigilance, a boundary that needs repair, or a comforting system that may not be enough on its own.

**Hades Watch Signal:** An antenna rises from the underclinic roof. Protection begins when the signal is noticed early.

**Vein Question:** What protection is real, and what protection is only a comforting interface?
```

---

## 12. Hades Watch Integration

### Arcane Tools Index Card

**Title:** `SIGILVEIN`  
**Subtitle:** `Rune scanner / glyph archive / underworld signal casting.`  
**CTA:** `Open the Vein`  
**Safety Badge:** `Reflective Tool · Not Prophecy`

Description:

```txt
Cast Elder Futhark-inspired glyphs through a Hades Watch myth-tech interface for journaling, symbolic reflection, creative prompts, and private signal analysis. The glyph is not the command. The signal is not the cage.
```

### Oracular Circuit Integration

The Oracular Circuit frames SIGILVEIN as an interpretive signal scanner: pattern analysis, symbolic prompt generation, cipher-adjacent ritual, static translation, and private reflective console.

```txt
We do not ask the glyph to rule us.
We ask what pattern survived the noise.
```

### Asclepian Veil / Black Clinic Integration

The Black Clinic overlay emphasizes care, grounding, burnout-aware spreads, crisis disclaimers, and non-diagnostic language.

```txt
A shadow signal is not a wound label.
It is a place to bring gentleness and choice.
```

### Daedalus Foundry Integration

The Foundry overlay treats runes as artifacts and tools: diagnostic spreads, project scans, build/repair language, spread blueprints, exportable data, and rune-card component logic.

```txt
Every glyph is a tool only after the hand decides how to hold it.
```

### Styx Rats Integration

The Rats support playful creative spreads: art prompts, graffiti pull, counter-narrative, morale, and joy as sabotage.

```txt
If the gods wanted clean walls, they should have built a kinder city.
```

### Dead Index Integration

The Dead Index overlay should be careful with memory, grief, legacy, and witness. Do not claim contact with the dead.

```txt
The archive remembers.
It does not impersonate the dead.
```

---

## 13. Placeholder Icon System

Use original icons only. Do not import copyrighted rune deck art.

Rune icon style:

- simple line glyph
- monochrome by default
- optional accent glow by rune category
- accessible label text
- decorative only unless user enables glyph-first mode

Spread icons:

```txt
icon-spread-single-glyph
icon-spread-underworld-thread
icon-spread-norn-trace
icon-spread-gate-check
icon-spread-black-clinic
icon-spread-oracular-scan
icon-spread-daedalus-diagnostic
icon-spread-styx-graffiti
icon-spread-dead-index-vein
icon-spread-five-cell-cross
icon-spread-underwatch-grid
```

---

## 14. Accessibility Requirements

SIGILVEIN must be readable and accessible before it is atmospheric.

Requirements:

- Every glyph must include text label and pronunciation/alternate spelling when useful.
- Do not rely on glyph shape alone.
- High contrast text.
- Keyboard navigation.
- Screen reader-friendly spread results.
- Reduced-motion mode.
- No flashing animations.
- Mobile-friendly card layouts.
- Plain-language toggle for users who prefer less poetic copy.
- Safety copy visible, not hidden in tiny footnotes.
- Saved readings private by default.
- Clear deletion flow.

Example accessible label:

```tsx
<span aria-label="Rune Fehu, Clear Signal">ᚠ</span>
```

---

## 15. Content Moderation Requirements

Because SIGILVEIN may support user-entered questions, notes, custom rune tags, and shared exports, moderation should account for hate-symbol use with extremist context, supremacist language, harassment, threats, self-harm crisis language, doxxing/private information, attempts to generate real-world tactical harm, and medical/legal/financial certainty-seeking.

### Sensitive Topic Handling

If user input includes crisis or self-harm language, the reader should not produce mystical certainty. It should gently encourage immediate support.

```txt
This tool is not a crisis service. Your safety matters more than any reading. Consider contacting local emergency support, a crisis line, or someone you trust right now. SIGILVEIN can pause here and offer a grounding prompt instead.
```

### Hate Symbol Context

```txt
Runes are historical writing symbols and are used in many non-hateful contexts. However, certain runes have been appropriated by extremist groups. Context matters. SIGILVEIN rejects racist and supremacist use.
```

Do not provide extremist symbol guides beyond this general warning. If a user asks for extremist readings or inscriptions, refuse and redirect to inclusive, anti-hate education or neutral historical context.

---

## 16. Export Format

Users should be able to export a reading as Markdown.

```md
# SIGILVEIN Reading

**Spread:** [Spread Title]  
**Date:** [ISO or local display date]  
**Question / Intention:** [Optional]  
**Mode:** [Random / Manual / Daily Seeded]  
**Shadow Signals:** [Enabled / Disabled]

> The glyph is not the command. The signal is not the cage.

## Summary

[Generated soft summary]

## Cast

### 1. [Position Label]

- **Rune:** [Glyph] [Rune Name]
- **SIGILVEIN Title:** [Hades Watch Title]
- **Orientation:** [Clear Signal / Shadow Signal]
- **Keywords:** [keywords]
- **Meaning:** [position-specific interpretation]
- **Vein Question:** [reflection prompt]

## Notes

[User notes]
```

Do not include private user ID, hidden metadata, or internal moderation flags in export.

---

## 17. Implementation Roadmap

### Phase 1 — Static Rune Index

- Add Arcane Tools route card.
- Add `/arcane-tools/sigilvein`.
- Seed static rune data in TypeScript.
- Render all 24 rune entries.
- Add safety and cultural guardrails.
- Add search/filter by rune name, keyword, and aett.

### Phase 2 — Basic Cast Engine

- Add spread catalog.
- Implement random rune selection without replacement.
- Implement optional shadow orientation.
- Render spread results.
- Add Markdown export.
- Add “copy reading” button.

### Phase 3 — User Saved Readings

- Add Prisma models or JSON-backed MVP storage.
- Save private readings to user account.
- Add reading ledger.
- Add delete/burn fragment action.
- Add tags and journal notes.

### Phase 4 — Daily Seeded Signal

- Add daily seeded cast mode.
- Prevent reroll loop for daily readings unless user explicitly clears/recasts.
- Add local timezone awareness.
- Show “Today’s Signal” on Arcane Tools dashboard.

### Phase 5 — Hades Watch Overlays

- Add faction overlays:
  - Oracular Circuit
  - Asclepian Veil
  - Daedalus Foundry
  - Styx Rats
  - Dead Index
- Add spread-specific visual modes.
- Add theme unlock hooks if future Arcane Tools themes exist.

### Phase 6 — Advanced Reflection

- Optional AI-assisted summary using strict safety prompt.
- Plain-language mode.
- Creative writing mode.
- Tabletop NPC / quest inspiration mode.
- No deterministic or professional-advice outputs.

---

## 18. Engineering Cursor Prompt

```txt
You are working in the Hades Watch Next.js/Prisma/PostgreSQL project.

Build the SIGILVEIN Arcane Tool from docs/arcane-tools/SIGILVEIN_RUNE_DECK.md.

Goal:
Create a Hades Watch-themed rune reading tool for symbolic reflection, journaling, and educational rune exploration. It must not present readings as guaranteed prophecy, medical/legal/financial advice, diagnosis, or crisis support.

Routes:
- /arcane-tools/sigilvein
- /arcane-tools/sigilvein/runes
- /arcane-tools/sigilvein/reading
- /arcane-tools/sigilvein/ledger if saved readings are implemented

Required:
1. Add the Arcane Tools index card for SIGILVEIN.
2. Create static TypeScript seed data for all 24 Elder Futhark runes using original descriptions from the markdown doc.
3. Create spread data for all spreads in the markdown doc.
4. Implement random casting without replacement.
5. Add optional Shadow Signal orientation. Make it clear that shadow is not bad or deterministic.
6. Render reading results with spread position, rune glyph/name, Hades Watch title, orientation, keywords, position-specific meaning, Hades Watch signal, and reflection prompt.
7. Include visible safety/cultural guardrails:
   - symbolic reflection only
   - no guaranteed predictions
   - no professional advice
   - no diagnosis
   - no crisis replacement
   - anti-hate / anti-extremist rune misuse note
8. Make saved readings private by default if persistence is added.
9. Add Markdown export.
10. Use accessible UI:
   - text labels for glyphs
   - keyboard navigation
   - reduced-motion support
   - high contrast
11. Do not copy proprietary rune deck text, copyrighted art, extremist content, or religious-certainty claims.
12. Run:
   npm run lint
   npm run build

Do not modify .env.
Do not commit .next.
Do not overwrite production users.
```

---

## 19. Reference Notes for Developers

SIGILVEIN uses the common Elder Futhark 24-rune sequence and broadly recognized modern rune-reading associations. The educational framing should remain humble: historical runes were writing systems, and modern divination meanings are interpretive.

Developer reminders:

- Rune glyphs are Unicode characters, but font rendering varies.
- Include text labels for every rune.
- Some fonts may not support runic Unicode; use fallback labels.
- Do not depend on a rune font being present.
- Do not ship third-party rune art unless licensed.
- Do not use extremist iconography or stylized variants associated with hate groups.
- Use context-sensitive anti-hate copy for Othala, Algiz, Sowilo, Tiwaz, Jera, and other symbols if public sharing is enabled.
- Keep cultural notes short and careful.
- Avoid making SIGILVEIN a theological authority.

Suggested public note:

```txt
SIGILVEIN draws from modern symbolic rune-reading traditions and Hades Watch fiction. It is not a complete history of runes, a religious authority, or a predictive system. Runes have been misused by extremist groups; this tool rejects that misuse and uses glyphs only for inclusive reflection, education, and creative symbolism.
```

---

## 20. Markdown Seed Checklist

Before implementation, verify that the seed data includes:

- [ ] all 24 Elder Futhark runes
- [ ] order number
- [ ] rune glyph
- [ ] slug
- [ ] aett
- [ ] transliteration
- [ ] literal / traditional association
- [ ] Hades Watch title
- [ ] core keywords
- [ ] clear signal keywords
- [ ] shadow signal keywords
- [ ] Hades Watch signal
- [ ] clear signal meaning
- [ ] shadow signal meaning
- [ ] reflection prompt
- [ ] cultural notes where needed
- [ ] placeholder icon name
- [ ] spread catalog
- [ ] route recommendations
- [ ] safety guardrails
- [ ] anti-hate guardrails
- [ ] export format
- [ ] implementation prompt

---

## 21. Closing Lore Fragment

```txt
[DEAD INDEX ADJACENT NODE // SIGILVEIN]

A glyph is pulled from the black bag.
A terminal light catches the edge.
A name older than the machine appears in a font the machine did not invent.

The operative waits.

No god speaks.
No fate locks.
No command descends.

Only a signal:
half memory,
half mirror,
half question.

The vein returns what is buried.

Not to rule the hand.

To remind it
that it is still
a hand.
```
