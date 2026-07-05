# Auxiliary Panzer Character Builder

> **Suggested save path:** `docs/arcane-tools/AUXILIARY_PANZER_CHARACTER_BUILDER.md`  
> **Future route:** `/arcane-tools/auxiliary-panzer` or `/arcane-tools/auxiliary-panzer/builder`  
> **Tool family:** Hades Watch → Arcane Tools  
> **Status:** Source document / seed-data blueprint / implementation brief  
> **Canon note:** “AUXILIARY PANZER” is always spelled in uppercase.

---

## 1. Purpose

**AUXILIARY PANZER** is a Hades Watch Arcane Tool for building, saving, editing, randomizing, exporting, and visually presenting tabletop fantasy characters.

Auxiliary Panzer is a **character forge, dossier console, and avatar-linked sheet builder**. It supports normal fantasy tabletop character creation while wrapping the sheet in a cyberpunk-gothic Hades Watch presentation layer: terminal HUD panels, myth-tech stat cores, underworld registry language, avatar builder hooks, and optional faction-flavored overlays.

The tool should allow a user to create a character in two major ways:

1. **Full Custom Build** — the user manually chooses species, class, background, ability scores, skills, proficiencies, equipment, spellcasting, notes, personality, avatar, and sheet theme.
2. **Guided Random Build** — the tool rolls or selects character elements through controlled randomization, then lets the user edit every result before saving.

Auxiliary Panzer is not a combat simulator first. It is a **tabletop character dossier**: useful at the table, readable on mobile, expressive in profile-style presentation, and flexible enough to support homebrew and custom campaign content.

### Core Intent

- Build fantasy tabletop characters using familiar 5e-style sheet concepts.
- Keep seed data generic, open/basic, and implementation-oriented.
- Avoid copying proprietary rulebook text or closed content.
- Let users enter custom details from material they own.
- Present the finished character like a Hades Watch operative dossier, fantasy adventurer registry, and old-web occult shrine interface.
- Integrate with a future avatar maker so the sheet can display a visual character portrait, token, frame, pose, and thematic UI skin.

### In-World Framing

Within Hades Watch, AUXILIARY PANZER is an old Underwatch auxiliary system recovered from a cracked myth-tech bunker. It was not built to predict destiny. It was built to inventory strange people before dangerous journeys.

It does not say who a character must be.

It asks what armor the soul has chosen to wear.

---

## 2. Safety, Licensing, and Use Guardrails

AUXILIARY PANZER must be built with clear use, safety, and licensing boundaries.

### Product Use Guardrails

- This is a **character sheet builder**, not an official rulebook replacement.
- It should help users organize tabletop fantasy character information.
- It should not claim to be affiliated with, endorsed by, or replacing any official tabletop publisher.
- It should support players using books they own, but the default seed data should stay generic/open/basic.
- It should support user-entered custom content for classes, subclasses, species, backgrounds, spells, equipment, features, and notes.
- It should not function as a paywalled marketplace for official content.
- It should not be framed as an exploit/min-max-only optimizer.
- It should remain useful for roleplay, journaling, campaign notes, and visual identity, not just combat.

### Licensing Guardrails

Do **not** embed or seed:

- Proprietary rulebook prose.
- Proprietary subclass text.
- Proprietary spell descriptions.
- Proprietary monster stat blocks or monster lore.
- Proprietary setting-specific species, lineages, factions, gods, planes, locations, or named organizations.
- Official art, icons, trade dress, page layouts, or distinctive UI styling from closed books.
- Long copied descriptions from any non-open source.

Seed data should use:

- Generic fantasy concepts.
- Short original descriptions.
- Implementation-oriented summaries.
- User-editable fields.
- Placeholder references for user-supplied content.
- Optional open-license catalog imports only when licensing is explicitly verified by a developer.

### Content Entry Guardrails

Users may enter custom content for their own private sheet use, including material from books they own. The app should treat such content as user-generated content and should provide a reminder that users are responsible for the content they enter.

Recommended UI note:

```txt
Custom entries are saved to your dossier. Only add content you have permission to use. AUXILIARY PANZER does not provide official rulebook text.
```

### Safety Guardrails

- No real-world weapons procurement, instructions, or tactical guidance.
- No instructions for real-world violence, evasion, exploitation, or harm.
- Fantasy combat stats are fictional tabletop gameplay mechanics only.
- “Tactical,” “loadout,” “armor,” and “panzer” language must remain clearly fictional and RPG-focused.
- The tool should not provide medical, legal, financial, or crisis advice.
- It should not diagnose personality, mental health, identity, or ability based on character choices.
- It should not pressure users into “optimal” choices.
- Avatar assets should be original Hades Watch assets, openly licensed assets, or user-created uploads.
- Avatar uploads should follow site-wide moderation and safety rules.

### UX Safety Tone

Use language like:

- “may fit”
- “suggested”
- “optional”
- “customize freely”
- “fictional gameplay mechanic”
- “tabletop-only”
- “user-entered content”

Avoid:

- “best build”
- “required”
- “must pick”
- “guaranteed strongest”
- “real combat loadout”
- “official text included”
- “replaces the book”

---

## 3. Tool Voice and UI Theme

AUXILIARY PANZER should feel like a character sheet shrine installed inside a gothic cyberpunk terminal.

It is tactical, but not real-world militaristic. It is dramatic, but not cluttered. It is flavorful, but never at the expense of readability.

### Voice Principles

- **Readable first.** The user should always understand what a stat, section, or choice does.
- **Myth-tech second.** Hades Watch flavor enhances the sheet instead of burying it.
- **Nonjudgmental.** No build shaming, no “wrong” characters, no forced optimization.
- **Table-ready.** Important numbers should be easy to find during a session.
- **Custom-content friendly.** The interface expects homebrew, house rules, and unusual campaigns.
- **Avatar-aware.** The sheet should always know whether it has a portrait, token, frame, or full avatar.
- **Old-web occult terminal.** Glowing tabs, static glyphs, shrine buttons, scanlines, metal labels, and dossier stamps are welcome, but the UI must remain accessible.

### Suggested UI Labels

| Standard Concept | AUXILIARY PANZER Label |
|---|---|
| Character Sheet | Character Dossier |
| Builder | Build Console |
| Species / Ancestry | Species Frame |
| Class | Class Engine |
| Subclass | Specialization Node |
| Background | Origin File |
| Ability Scores | Ability Core |
| Skills | Skill Matrix |
| Saving Throws | Save Lattice |
| Equipment | Loadout Bay |
| Inventory | Cargo Hold |
| Spellcasting | Spell Grid |
| Features / Traits | Trait Archive |
| Personality | Persona Log |
| Notes | Field Notes |
| Avatar Builder | Avatar Forge |
| Save | Save Dossier |
| Export | Export Sheet |
| Randomize | Roll From Static |
| Level Up | Advance Protocol |
| Theme | HUD Skin |
| Hit Points | Vital Reserve |
| Armor Class | Guard Rating |
| Initiative | First Signal |
| Speed | Movement Rate |

### Visual Direction

- Black-glass panels with worn bronze, violet, bone, green, or acid accents.
- Terminal cards that feel like classified character records.
- Optional faction overlays from Hades Watch factions.
- Iconography mixing fantasy gear, mythic relics, and cybernetic HUD symbols.
- Stylized “registry” language without implying real-world military use.
- A deliberate old-web occult feeling: shrine links, glyph badges, stamped metadata, scanline separators.

### Avoid

- Unreadable tiny HUD labels.
- Excessive neon clutter.
- Combat glorification beyond tabletop mechanics.
- Copying official fantasy sourcebook UI styling.
- Making every character feel like a Hades Watch operative if the user wants a normal fantasy adventurer.
- Removing standard tabletop clarity in favor of lore language.

---

## 4. Core Character Sheet Data Schema

The schema should support ordinary fantasy tabletop play, Hades Watch presentation, avatar integration, custom content, exports, and future campaign tools.

### Primary Character Type

```ts
type AuxiliaryPanzerCharacter = {
  id: string
  userId: string
  characterName: string
  playerName?: string

  speciesId?: string
  speciesName?: string
  classId?: string
  className?: string
  subclassName?: string
  backgroundId?: string
  backgroundName?: string

  level: number
  experiencePoints?: number
  alignment?: string
  pronouns?: string
  age?: string
  height?: string
  weight?: string
  appearanceNotes?: string

  abilityScores: {
    strength: number
    dexterity: number
    constitution: number
    intelligence: number
    wisdom: number
    charisma: number
  }

  abilityGenerationMethod: "point_spread" | "standard_array" | "random_roll" | "manual"

  proficiencyBonus: number
  savingThrowProficiencies: string[]
  skillProficiencies: string[]

  armorClass?: number
  initiative?: number
  speed?: number
  maxHitPoints?: number
  currentHitPoints?: number
  temporaryHitPoints?: number
  hitDice?: string

  senses?: string[]
  languages?: string[]
  proficiencies?: string[]
  tools?: string[]

  attacks?: AuxiliaryPanzerAttack[]
  equipment?: AuxiliaryPanzerEquipment[]
  currency?: AuxiliaryPanzerCurrency

  classFeatures?: AuxiliaryPanzerFeature[]
  speciesTraits?: AuxiliaryPanzerFeature[]
  backgroundFeatures?: AuxiliaryPanzerFeature[]
  feats?: AuxiliaryPanzerFeature[]

  spellcasting?: AuxiliaryPanzerSpellcasting

  personality?: {
    traits?: string[]
    ideals?: string[]
    bonds?: string[]
    flaws?: string[]
    backstory?: string
    goals?: string[]
    allies?: string[]
    rivals?: string[]
  }

  hadesWatchOverlay?: AuxiliaryPanzerOverlay
  avatar?: AuxiliaryPanzerAvatar

  notes?: string
  createdAt: string
  updatedAt: string
}
```

### Supporting Types

```ts
type AuxiliaryPanzerAbilityKey =
  | "strength"
  | "dexterity"
  | "constitution"
  | "intelligence"
  | "wisdom"
  | "charisma"

type AuxiliaryPanzerAttack = {
  id: string
  name: string
  attackType: "melee" | "ranged" | "spell" | "custom"
  abilityKey?: AuxiliaryPanzerAbilityKey
  attackBonus?: number
  damage?: string
  damageType?: string
  range?: string
  notes?: string
  source?: "class" | "species" | "equipment" | "spell" | "custom"
  icon?: string
}

type AuxiliaryPanzerEquipment = {
  id: string
  name: string
  category:
    | "armor"
    | "weapon"
    | "tool"
    | "gear"
    | "focus"
    | "consumable"
    | "treasure"
    | "custom"
  quantity: number
  weight?: number
  equipped?: boolean
  description?: string
  notes?: string
  icon?: string
  source?: "seed" | "user" | "import"
}

type AuxiliaryPanzerCurrency = {
  copper?: number
  silver?: number
  electrum?: number
  gold?: number
  platinum?: number
  custom?: Record<string, number>
}

type AuxiliaryPanzerFeature = {
  id: string
  name: string
  source:
    | "class"
    | "subclass"
    | "species"
    | "background"
    | "feat"
    | "item"
    | "campaign"
    | "custom"
  levelGained?: number
  summary: string
  rulesNote?: string
  uses?: {
    max?: number
    current?: number
    resetOn?: "short_rest" | "long_rest" | "daily" | "session" | "custom"
  }
  tags?: string[]
  icon?: string
  isUserEntered?: boolean
}

type AuxiliaryPanzerSpellcasting = {
  spellcastingClass?: string
  spellcastingAbility?: AuxiliaryPanzerAbilityKey
  spellSaveDC?: number
  spellAttackBonus?: number
  casterLevel?: number
  pactMagic?: boolean
  preparedSpellIds?: string[]
  knownSpellIds?: string[]
  spellSlots?: AuxiliaryPanzerSpellSlot[]
  spells?: AuxiliaryPanzerSpell[]
  notes?: string
}

type AuxiliaryPanzerSpellSlot = {
  level: number
  max: number
  used: number
}

type AuxiliaryPanzerSpell = {
  id: string
  name: string
  level: number
  school?: string
  castingTime?: string
  range?: string
  components?: string[]
  duration?: string
  concentration?: boolean
  ritual?: boolean
  prepared?: boolean
  summary?: string
  rulesNote?: string
  source?: "seed" | "user" | "import"
  icon?: string
}

type AuxiliaryPanzerOverlay = {
  enabled: boolean
  mode:
    | "none"
    | "hades_watch"
    | "chthonic_uprising"
    | "underworld_mercenary"
    | "black_clinic"
    | "oracle_static"
    | "labyrinth_forge"
    | "styx_riot"
    | "cerberus_gate"
    | "custom"
  callsign?: string
  registryNumber?: string
  factionSlug?: string
  factionTitle?: string
  dossierStamp?: string
  hudThemeId?: string
  flavorTags?: string[]
  displayWarnings?: string[]
}

type AuxiliaryPanzerAvatar = {
  avatarId?: string
  portraitUrl?: string
  tokenUrl?: string
  fullBodyUrl?: string
  speciesFrameId?: string
  classPoseId?: string
  backgroundSceneId?: string
  equipmentLayerIds?: string[]
  colorPaletteId?: string
  expressionId?: string
  iconId?: string
  altText?: string
  userUploaded?: boolean
  assetCredits?: string
}
```

### Design Notes

- `speciesName`, `className`, and `backgroundName` are denormalized display fields so exported sheets remain readable even if seed options change.
- `subclassName` is a plain string in the base schema to avoid seeding proprietary subclass catalogs.
- `features` use short summaries and optional user-entered `rulesNote`.
- `spell.summary` should never seed copied spell descriptions. It can be blank, short, or user-entered.
- `hadesWatchOverlay.enabled` controls whether the character is displayed as normal fantasy or Hades Watch-flavored.
- `avatar` is optional but should be first-class in the UI.

---

## 5. Builder Modes and User Flow

AUXILIARY PANZER should support a guided wizard and a freeform editor.

### Primary Modes

| Mode | Description |
|---|---|
| Guided Build | Step-by-step character creation with suggestions and validation. |
| Quick Random | Generates a coherent starting character using default/random tables. |
| Manual Sheet | Blank editable sheet for existing characters. |
| Import / Paste | Future mode for pasting user-owned character data into structured fields. |
| Clone Existing | Duplicate a saved dossier and edit the copy. |
| Level-Up Mode | Update level, HP, features, spells, and proficiency bonus. |
| Presentation Mode | View-only sheet designed for table use and sharing if enabled. |

### Guided Build Steps

1. **Open Build Console**
   - Choose new character, clone, or manual sheet.
   - Choose normal fantasy sheet or Hades Watch overlay.
   - Optional: choose campaign profile / house rules.

2. **Identity**
   - Character name.
   - Player name.
   - Pronouns.
   - Age / height / appearance.
   - Optional callsign if Hades Watch overlay is active.

3. **Species Frame**
   - Select species/ancestry from generic seed catalog.
   - Enter custom species if needed.
   - Apply default speed, senses, languages, and traits if selected.
   - Choose avatar frame recommendations.

4. **Class Engine**
   - Select class archetype.
   - Enter custom class if needed.
   - Select level.
   - Enter subclass/specialization as free text or custom catalog item.
   - Apply hit die, saving throw proficiencies, class feature placeholders, and spellcasting flags.

5. **Origin File**
   - Select background.
   - Apply generic skill/tool/language suggestions.
   - Add personality, goals, bonds, flaws, and campaign notes.

6. **Ability Core**
   - Choose ability generation method:
     - Point spread.
     - Standard array.
     - Random roll.
     - Manual.
   - Assign scores.
   - Display modifiers.
   - Validate against selected method.

7. **Skill Matrix**
   - Choose skill proficiencies based on species/class/background/custom picks.
   - Display ability links and proficiency math.
   - Support expertise/double proficiency as an optional flag if the table uses it.

8. **Vital Systems**
   - Set HP, AC, initiative, speed, hit dice.
   - Auto-calculate what can be derived, but always allow manual override.

9. **Loadout Bay**
   - Add armor, weapons, gear, tools, focus items, currency, and custom equipment.
   - Auto-generate attacks from equipped weapons only when enough data exists.
   - Support manual attack rows.

10. **Spell Grid**
    - Show only for spellcasting-enabled classes or manual activation.
    - Support cantrips / level 0 spells if the selected ruleset uses them.
    - Track known, prepared, slots, save DC, and spell attack bonus.
    - Do not seed closed spell descriptions.

11. **Trait Archive**
    - Review species traits, class features, background features, feats, and custom notes.
    - Features should use concise original summaries and user-editable rules notes.

12. **Persona Log**
    - Personality traits, ideals, bonds, flaws.
    - Backstory.
    - Goals.
    - Allies.
    - Rivals.
    - Campaign secrets.

13. **Avatar Forge**
    - Choose portrait/token/full-body asset.
    - Use species, class, and background to recommend avatar frames.
    - Allow upload or original Hades Watch avatar layers.
    - Add alt text.

14. **HUD Skin**
    - Choose sheet theme.
    - Recommended themes can come from species, class, background, or Hades Watch overlay.
    - Ensure contrast and accessibility.

15. **Save Dossier**
    - Validate required fields.
    - Save as draft or complete.
    - Export JSON/Markdown/PDF later if supported.

---

## 6. Ability Score Generation

AUXILIARY PANZER should support several ability generation methods without enforcing a single table tradition.

### Ability Keys

| Ability | Abbrev | AUXILIARY PANZER Label | Icon |
|---|---:|---|---|
| Strength | STR | Force Core | `icon://ap/ability/strength` |
| Dexterity | DEX | Reflex Core | `icon://ap/ability/dexterity` |
| Constitution | CON | Vital Core | `icon://ap/ability/constitution` |
| Intelligence | INT | Logic Core | `icon://ap/ability/intelligence` |
| Wisdom | WIS | Instinct Core | `icon://ap/ability/wisdom` |
| Charisma | CHA | Signal Core | `icon://ap/ability/charisma` |

### Method: Point Spread

A point spread is a selectable set of six scores that users assign to abilities. This is similar to a standard array workflow but can support custom arrays.

Recommended default spread:

```txt
15, 14, 13, 12, 10, 8
```

Implementation notes:

- Allow admins to define additional spreads.
- Let users drag scores into ability slots.
- Validate that each spread value is used once unless manual override is active.
- Display “house rule” if the spread differs from the default.

### Method: Standard Array

Standard array can use the same default spread above, but should be labeled separately for users who expect that terminology.

Implementation notes:

- Store as `abilityGenerationMethod: "standard_array"`.
- Allow species/class/background suggestions without forcing choices.
- Do not auto-optimize unless the user requests suggestions.

### Method: Point Buy Style Setup

Point buy style setup should be represented as a configurable purchase table rather than hardcoded rule prose.

Example implementation data:

```ts
type AbilityPointBuyConfig = {
  id: string
  name: string
  startingScore: number
  minScore: number
  maxScore: number
  pointsAvailable: number
  costByScore: Record<number, number>
}
```

Suggested generic default:

```json
{
  "id": "generic-point-buy",
  "name": "Generic Point Buy",
  "startingScore": 8,
  "minScore": 8,
  "maxScore": 15,
  "pointsAvailable": 27,
  "costByScore": {
    "8": 0,
    "9": 1,
    "10": 2,
    "11": 3,
    "12": 4,
    "13": 5,
    "14": 7,
    "15": 9
  }
}
```

Implementation notes:

- Do not describe this as the only official method.
- Let admins create campaign-specific point-buy configs.
- Keep the purchase table editable.
- Store final scores on the character, not just the point-buy config.

### Method: Random Roll

Random roll should support multiple dice formulas as configurable presets.

Recommended default random roll preset:

```txt
Roll 4d6, drop the lowest die, sum the remaining 3. Repeat 6 times.
```

Implementation notes:

- Display each roll and the kept dice.
- Allow reroll only if campaign settings allow.
- Allow assignment after rolling.
- Store the method and optional roll log.
- Let user convert to manual after save if needed.

Suggested roll log type:

```ts
type AuxiliaryPanzerAbilityRollLog = {
  formula: string
  results: {
    abilityKey?: AuxiliaryPanzerAbilityKey
    dice: number[]
    dropped?: number[]
    total: number
  }[]
  seed?: string
  createdAt: string
}
```

### Method: Manual

Manual mode lets the user type any valid score within configured limits.

Implementation notes:

- Useful for existing characters.
- Show “manual / custom” label.
- Soft-warn if scores are outside the campaign’s recommended range.
- Do not block unusual scores if the user intentionally enables custom content.

---

## 7. Derived Stats and Calculation Rules

The app should calculate common values where possible but allow manual override.

### Ability Modifier

```ts
function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}
```

Display examples:

| Score | Modifier |
|---:|---:|
| 8 | -1 |
| 10 | 0 |
| 12 | +1 |
| 14 | +2 |
| 16 | +3 |
| 18 | +4 |
| 20 | +5 |

### Proficiency Bonus

Use a configurable level table.

Generic default:

| Level Range | Proficiency Bonus |
|---|---:|
| 1–4 | +2 |
| 5–8 | +3 |
| 9–12 | +4 |
| 13–16 | +5 |
| 17–20 | +6 |

Implementation notes:

- Store `proficiencyBonus` directly on the character at save time.
- Auto-update when level changes unless manual override is active.
- Allow alternate campaign progression tables.

### Initiative

Default:

```txt
initiative = Dexterity modifier
```

Implementation notes:

- Allow manual bonuses.
- Show calculated base and final override.

### Saving Throws

Default save formula:

```txt
ability modifier + proficiency bonus if proficient + custom modifiers
```

Implementation notes:

- Each save row should include:
  - ability key
  - base modifier
  - proficiency flag
  - custom bonus
  - total
- Do not hardcode class save proficiencies without seed option data.

### Skills

Default skill formula:

```txt
linked ability modifier + proficiency bonus if proficient + custom modifiers
```

Optional flags:

- proficient
- expertise / double proficiency
- half proficiency
- disadvantage note
- custom bonus
- source notes

### Armor Class

Default AC can be manually set or calculated from equipped armor if a ruleset supports it.

Implementation notes:

- Store manual AC as the source of truth unless user enables equipment calculation.
- For basic seed equipment, use short mechanical fields only.
- Do not copy armor descriptions from rulebooks.
- Show “manual override active” when relevant.

### Hit Points

Implementation should support:

- Manual max HP.
- Average per-level HP helper.
- Rolled HP helper.
- Current HP.
- Temporary HP.
- Hit dice tracking.
- Death save tracker if enabled by campaign settings.

Suggested HP helper type:

```ts
type AuxiliaryPanzerHitPointLog = {
  level: number
  method: "manual" | "average" | "rolled"
  hitDie?: string
  roll?: number
  constitutionModifier?: number
  totalAdded: number
  notes?: string
}
```

### Speed

Default speed may come from species. It should always be editable.

Supported fields:

```ts
type AuxiliaryPanzerMovement = {
  walking?: number
  climbing?: number
  swimming?: number
  flying?: number
  burrowing?: number
  hover?: boolean
  notes?: string
}
```

---

## 8. Option Catalog Architecture

AUXILIARY PANZER should use seedable option catalogs. Every catalog item should be concise, original, icon-ready, and safe to display.

### Base Option Shape

```ts
type AuxiliaryPanzerOptionBase = {
  id: string
  slug: string
  name: string
  shortName?: string
  summary: string
  icon: string
  tags?: string[]
  source: "seed" | "user" | "admin" | "import"
  licenseTag?: "generic" | "open" | "user_entered" | "custom"
  enabled: boolean
  sortOrder?: number
}
```

### Catalog Types

| Catalog | Purpose |
|---|---|
| Species Catalog | Generic ancestry/species choices and traits. |
| Class Catalog | Class archetypes, hit dice, save proficiencies, spellcasting flags. |
| Background Catalog | Origin files, skills, tools, languages, suggested equipment. |
| Skill Catalog | Skill names, linked abilities, icons, tags. |
| Proficiency Catalog | Armor, weapon, tool, language, and custom proficiency groups. |
| Equipment Catalog | Basic gear, armor, weapons, tools, packs, treasure entries. |
| Spell Catalog | Safe spell metadata and optional user-entered summaries. |
| Feature Catalog | Generic feature placeholders and homebrew entries. |
| Theme Catalog | Sheet skins based on species, class, background, and Hades Watch overlays. |
| Avatar Asset Catalog | Frames, poses, portraits, tokens, colors, backgrounds, and layers. |

---

## 9. Seed Data: Species / Ancestry Catalog

Species should be presented as flexible fantasy ancestry frames. Seed summaries must be original and short.

### Species Option Type

```ts
type AuxiliaryPanzerSpeciesOption = AuxiliaryPanzerOptionBase & {
  type: "species"
  defaultSpeed?: number
  sizeOptions?: string[]
  suggestedAbilityTags?: AuxiliaryPanzerAbilityKey[]
  senses?: string[]
  languages?: string[]
  traitPlaceholders?: AuxiliaryPanzerFeature[]
  recommendedThemes?: string[]
  recommendedAvatarFrames?: string[]
}
```

### Default Species Options

| Slug | Name | Summary | Icon | Theme Hint |
|---|---|---|---|---|
| `human` | Human | Adaptable folk shaped by ambition, community, and circumstance. | `icon://ap/species/human` | `theme://ap/species/human-ledger` |
| `elf` | Elf | Long-lived wanderers with keen senses and old memory. | `icon://ap/species/elf` | `theme://ap/species/elf-moonwire` |
| `dwarf` | Dwarf | Stubborn makers, delvers, and oath-keepers with deep roots. | `icon://ap/species/dwarf` | `theme://ap/species/dwarf-forgeplate` |
| `halfling` | Halfling | Small, steady travelers with quiet courage and sharp instincts. | `icon://ap/species/halfling` | `theme://ap/species/halfling-hearthglyph` |
| `gnome` | Gnome | Clever tinkerers and odd scholars with restless curiosity. | `icon://ap/species/gnome` | `theme://ap/species/gnome-sparkglass` |
| `orc-blooded` | Orc-Blooded | Powerful descendants of hard-surviving clans and border legends. | `icon://ap/species/orc-blooded` | `theme://ap/species/orc-ironhide` |
| `infernal-blooded` | Infernal-Blooded | Marked by underworld fire, old bargains, or strange ancestry. | `icon://ap/species/infernal-blooded` | `theme://ap/species/infernal-redline` |
| `celestial-blooded` | Celestial-Blooded | Touched by luminous inheritance, omen, or sacred myth. | `icon://ap/species/celestial-blooded` | `theme://ap/species/celestial-aurora` |
| `drakekin` | Drakekin | Scale-marked folk carrying draconic echoes and elemental presence. | `icon://ap/species/drakekin` | `theme://ap/species/drakekin-scalegrid` |
| `automaton-soul` | Automaton-Soul | Constructed or awakened beings with memory, will, and mystery. | `icon://ap/species/automaton-soul` | `theme://ap/species/automaton-reliccore` |
| `custom-species` | Custom Species | User-entered ancestry, lineage, people, or origin. | `icon://ap/species/custom` | `theme://ap/custom` |

### Species Seed JSON Example

```json
[
  {
    "id": "species-human",
    "slug": "human",
    "name": "Human",
    "summary": "Adaptable folk shaped by ambition, community, and circumstance.",
    "icon": "icon://ap/species/human",
    "source": "seed",
    "licenseTag": "generic",
    "enabled": true,
    "defaultSpeed": 30,
    "sizeOptions": ["Small", "Medium"],
    "suggestedAbilityTags": ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"],
    "senses": [],
    "languages": ["Common"],
    "traitPlaceholders": [
      {
        "id": "feature-human-versatility-placeholder",
        "name": "Versatile Origin",
        "source": "species",
        "summary": "A flexible species feature slot. Configure according to your table's rules.",
        "tags": ["customize"]
      }
    ],
    "recommendedThemes": ["human-ledger"],
    "recommendedAvatarFrames": ["frame-human-standard"]
  }
]
```

---

## 10. Seed Data: Class Catalog

Classes should be normal fantasy tabletop archetypes with short original summaries. Do not seed proprietary subclass text.

### Class Option Type

```ts
type AuxiliaryPanzerClassOption = AuxiliaryPanzerOptionBase & {
  type: "class"
  hitDie?: "d6" | "d8" | "d10" | "d12" | "custom"
  primaryAbilitySuggestions?: AuxiliaryPanzerAbilityKey[]
  savingThrowProficiencies?: AuxiliaryPanzerAbilityKey[]
  armorTraining?: string[]
  weaponTraining?: string[]
  toolTraining?: string[]
  spellcastingType?: "none" | "full" | "half" | "third" | "pact" | "custom"
  spellcastingAbility?: AuxiliaryPanzerAbilityKey
  skillPickConfig?: {
    choose: number
    from: string[]
  }
  featurePlaceholders?: AuxiliaryPanzerFeature[]
  recommendedThemes?: string[]
  recommendedAvatarPoses?: string[]
}
```

### Default Class Options

| Slug | Name | Summary | Icon | Spellcasting Type |
|---|---|---|---|---|
| `barbarian` | Barbarian | A primal warrior powered by fury, endurance, and instinct. | `icon://ap/class/barbarian` | none |
| `bard` | Bard | A performer-scholar whose art, story, and charm alter the field. | `icon://ap/class/bard` | full |
| `cleric` | Cleric | A divine channeler shaped by faith, oath, mystery, or sacred service. | `icon://ap/class/cleric` | full |
| `druid` | Druid | A nature-bonded mystic drawing power from wild cycles and old earth. | `icon://ap/class/druid` | full |
| `fighter` | Fighter | A disciplined combatant trained in arms, armor, and battlefield control. | `icon://ap/class/fighter` | none |
| `monk` | Monk | A focused martial adept who channels body, breath, and discipline. | `icon://ap/class/monk` | none |
| `paladin` | Paladin | An oath-driven champion empowered by conviction and protective force. | `icon://ap/class/paladin` | half |
| `ranger` | Ranger | A pathfinder, hunter, and border guardian skilled in terrain and threats. | `icon://ap/class/ranger` | half |
| `rogue` | Rogue | A precise operative using stealth, skill, timing, and opportunity. | `icon://ap/class/rogue` | none |
| `sorcerer` | Sorcerer | A spellcaster whose magic comes from bloodline, event, or inner spark. | `icon://ap/class/sorcerer` | full |
| `warlock` | Warlock | A pact-bound occultist drawing power from a strange patron or source. | `icon://ap/class/warlock` | pact |
| `wizard` | Wizard | A learned arcanist who studies, records, and shapes formal magic. | `icon://ap/class/wizard` | full |
| `custom-class` | Custom Class | User-entered class, archetype, or campaign-specific role. | `icon://ap/class/custom` | custom |

### Class Seed JSON Example

```json
[
  {
    "id": "class-fighter",
    "slug": "fighter",
    "name": "Fighter",
    "summary": "A disciplined combatant trained in arms, armor, and battlefield control.",
    "icon": "icon://ap/class/fighter",
    "source": "seed",
    "licenseTag": "generic",
    "enabled": true,
    "hitDie": "d10",
    "primaryAbilitySuggestions": ["strength", "dexterity", "constitution"],
    "savingThrowProficiencies": ["strength", "constitution"],
    "armorTraining": ["light", "medium", "heavy", "shield"],
    "weaponTraining": ["simple", "martial"],
    "spellcastingType": "none",
    "skillPickConfig": {
      "choose": 2,
      "from": ["acrobatics", "animal-handling", "athletics", "history", "insight", "intimidation", "perception", "survival"]
    },
    "featurePlaceholders": [
      {
        "id": "feature-fighter-level-1-style-placeholder",
        "name": "Combat Training Feature",
        "source": "class",
        "levelGained": 1,
        "summary": "A class feature slot for your table's fighter-style starting feature.",
        "tags": ["class", "placeholder"]
      }
    ],
    "recommendedThemes": ["iron-vanguard"],
    "recommendedAvatarPoses": ["pose-weapon-ready", "pose-shield-line"]
  }
]
```

---

## 11. Seed Data: Background Catalog

Backgrounds should be generic origin files that suggest skills, tools, languages, equipment categories, and personality prompts.

### Background Option Type

```ts
type AuxiliaryPanzerBackgroundOption = AuxiliaryPanzerOptionBase & {
  type: "background"
  skillSuggestions?: string[]
  toolSuggestions?: string[]
  languageSuggestions?: string[]
  equipmentSuggestions?: string[]
  featurePlaceholder?: AuxiliaryPanzerFeature
  personalityPrompts?: {
    traits?: string[]
    ideals?: string[]
    bonds?: string[]
    flaws?: string[]
  }
  recommendedThemes?: string[]
  recommendedAvatarScenes?: string[]
}
```

### Default Background Options

| Slug | Name | Summary | Icon |
|---|---|---|---|
| `acolyte` | Acolyte | Raised or trained around ritual, doctrine, temple work, or sacred duty. | `icon://ap/background/acolyte` |
| `artisan` | Artisan | A maker, craftsperson, guild worker, or trade specialist. | `icon://ap/background/artisan` |
| `criminal` | Criminal | A survivor of illicit networks, hidden routes, and dangerous contacts. | `icon://ap/background/criminal` |
| `entertainer` | Entertainer | A performer, storyteller, athlete, musician, or public persona. | `icon://ap/background/entertainer` |
| `folk-hero` | Folk Hero | A local figure known for standing up when others could not. | `icon://ap/background/folk-hero` |
| `hermit` | Hermit | A secluded seeker shaped by isolation, discovery, or retreat. | `icon://ap/background/hermit` |
| `noble` | Noble | Born or adopted into status, obligation, inheritance, or court politics. | `icon://ap/background/noble` |
| `outlander` | Outlander | A traveler of wild roads, borderlands, ruins, or distant settlements. | `icon://ap/background/outlander` |
| `sage` | Sage | A researcher, archivist, apprentice, scholar, or keeper of records. | `icon://ap/background/sage` |
| `sailor` | Sailor | A deckhand, navigator, river-runner, or worker of ships and ports. | `icon://ap/background/sailor` |
| `soldier` | Soldier | A veteran of patrols, militias, campaigns, or organized defense. | `icon://ap/background/soldier` |
| `urchin` | Urchin | A streetwise survivor raised among alleys, rooftops, markets, or ruins. | `icon://ap/background/urchin` |
| `custom-background` | Custom Background | User-entered origin file or campaign-specific background. | `icon://ap/background/custom` |

### Background Prompt Examples

```json
{
  "id": "background-sage",
  "slug": "sage",
  "name": "Sage",
  "summary": "A researcher, archivist, apprentice, scholar, or keeper of records.",
  "icon": "icon://ap/background/sage",
  "source": "seed",
  "licenseTag": "generic",
  "enabled": true,
  "skillSuggestions": ["arcana", "history"],
  "languageSuggestions": ["Choose one or more according to your table"],
  "equipmentSuggestions": ["writing tools", "notes", "reference token"],
  "featurePlaceholder": {
    "id": "feature-sage-research-placeholder",
    "name": "Research Contact Feature",
    "source": "background",
    "summary": "A background feature slot for research access, contacts, or archive knowledge according to your table.",
    "tags": ["background", "placeholder"]
  },
  "personalityPrompts": {
    "traits": ["What question can your character not stop chasing?"],
    "ideals": ["What truth is worth protecting?"],
    "bonds": ["Who taught your character to seek knowledge?"],
    "flaws": ["What knowledge tempts your character into risk?"]
  },
  "recommendedThemes": ["archive-amber"],
  "recommendedAvatarScenes": ["scene-library-ruin", "scene-candle-desk"]
}
```

---

## 12. Seed Data: Skills

Skills should be configurable but include a familiar generic baseline.

### Skill Option Type

```ts
type AuxiliaryPanzerSkillOption = AuxiliaryPanzerOptionBase & {
  type: "skill"
  abilityKey: AuxiliaryPanzerAbilityKey
  hudLabel?: string
}
```

### Default Skill Matrix

| Slug | Name | Ability | AUXILIARY PANZER HUD Label | Icon |
|---|---|---|---|---|
| `acrobatics` | Acrobatics | Dexterity | Balance Thread | `icon://ap/skill/acrobatics` |
| `animal-handling` | Animal Handling | Wisdom | Beast Signal | `icon://ap/skill/animal-handling` |
| `arcana` | Arcana | Intelligence | Arcane Index | `icon://ap/skill/arcana` |
| `athletics` | Athletics | Strength | Force Application | `icon://ap/skill/athletics` |
| `deception` | Deception | Charisma | False Signal | `icon://ap/skill/deception` |
| `history` | History | Intelligence | Memory Archive | `icon://ap/skill/history` |
| `insight` | Insight | Wisdom | Motive Scan | `icon://ap/skill/insight` |
| `intimidation` | Intimidation | Charisma | Pressure Field | `icon://ap/skill/intimidation` |
| `investigation` | Investigation | Intelligence | Evidence Sweep | `icon://ap/skill/investigation` |
| `medicine` | Medicine | Wisdom | Field Care | `icon://ap/skill/medicine` |
| `nature` | Nature | Intelligence | Wild Index | `icon://ap/skill/nature` |
| `perception` | Perception | Wisdom | Threat Lens | `icon://ap/skill/perception` |
| `performance` | Performance | Charisma | Stage Signal | `icon://ap/skill/performance` |
| `persuasion` | Persuasion | Charisma | Accord Pulse | `icon://ap/skill/persuasion` |
| `religion` | Religion | Intelligence | Rite Archive | `icon://ap/skill/religion` |
| `sleight-of-hand` | Sleight of Hand | Dexterity | Fine Motion | `icon://ap/skill/sleight-of-hand` |
| `stealth` | Stealth | Dexterity | Ghost Step | `icon://ap/skill/stealth` |
| `survival` | Survival | Wisdom | Field Endurance | `icon://ap/skill/survival` |

---

## 13. Proficiencies, Tools, and Languages

The tool should treat proficiencies as structured tags rather than hardcoded rule text.

### Proficiency Type

```ts
type AuxiliaryPanzerProficiency = {
  id: string
  name: string
  category:
    | "armor"
    | "weapon"
    | "tool"
    | "language"
    | "vehicle"
    | "instrument"
    | "game"
    | "custom"
  slug: string
  summary?: string
  icon: string
  source: "seed" | "user" | "admin" | "import"
}
```

### Default Proficiency Categories

| Category | Examples | Icon |
|---|---|---|
| Armor | Light, medium, heavy, shields | `icon://ap/proficiency/armor` |
| Weapons | Simple, martial, custom groups | `icon://ap/proficiency/weapon` |
| Tools | Artisan tools, kits, instruments, gaming sets | `icon://ap/proficiency/tool` |
| Languages | Common, regional, ancient, custom | `icon://ap/proficiency/language` |
| Vehicles | Land, water, air, custom | `icon://ap/proficiency/vehicle` |
| Custom | Campaign-specific proficiencies | `icon://ap/proficiency/custom` |

### Language Seed Philosophy

Default language entries should be minimal and generic:

- Common.
- Dwarvish.
- Elvish.
- Giant.
- Gnomish.
- Goblin.
- Halfling.
- Orc.
- Draconic.
- Infernal.
- Celestial.
- Sylvan.
- Undercommon.
- Primordial.
- Custom Language.

These are labels for sheet organization, not setting lore.

---

## 14. Equipment and Loadout Bay

AUXILIARY PANZER should support equipment without becoming a real-world gear guide.

### Equipment Type

```ts
type AuxiliaryPanzerEquipmentOption = AuxiliaryPanzerOptionBase & {
  type: "equipment"
  category:
    | "armor"
    | "weapon"
    | "adventuring-gear"
    | "tool"
    | "focus"
    | "pack"
    | "consumable"
    | "treasure"
    | "custom"
  cost?: {
    amount: number
    currency: string
  }
  weight?: number
  mechanical?: {
    armorClassBase?: number
    armorClassFormula?: string
    damage?: string
    damageType?: string
    properties?: string[]
    range?: string
    requiresProficiency?: string[]
  }
  summary?: string
}
```

### Default Equipment Categories

| Category | Purpose | Icon |
|---|---|---|
| Armor | Defensive equipment and shields. | `icon://ap/equipment/armor` |
| Weapons | Fictional tabletop attack items. | `icon://ap/equipment/weapon` |
| Adventuring Gear | Ropes, torches, packs, bedrolls, rations, tools. | `icon://ap/equipment/gear` |
| Tools | Artisan tools, kits, musical instruments, custom tools. | `icon://ap/equipment/tool` |
| Focus | Arcane, divine, primal, occult, or custom spell focuses. | `icon://ap/equipment/focus` |
| Consumables | Potions, scrolls, supplies, charges, limited-use items. | `icon://ap/equipment/consumable` |
| Treasure | Gems, art objects, oddities, valuables. | `icon://ap/equipment/treasure` |
| Custom | User-entered items. | `icon://ap/equipment/custom` |

### Safe Seed Equipment Guidance

Seed only short mechanical summaries, not copied text.

Acceptable:

```json
{
  "id": "equipment-shortbow",
  "slug": "shortbow",
  "name": "Shortbow",
  "summary": "A light ranged weapon entry for tabletop play.",
  "category": "weapon",
  "icon": "icon://ap/equipment/weapon/bow",
  "source": "seed",
  "licenseTag": "generic",
  "enabled": true,
  "mechanical": {
    "damage": "1d6",
    "damageType": "piercing",
    "properties": ["ammunition", "two-handed"],
    "range": "80/320"
  }
}
```

Avoid:

- Long descriptions from official books.
- Real-world tactical advice.
- Detailed real-world weapon handling.
- Modern weapon procurement details.

---

## 15. Spell Grid

Spell support must be robust but licensing-safe.

### Spell Catalog Rules

Default seed spells may include names and metadata only if licensing is verified or the names are generic enough for the project’s policy. To stay safe, the first implementation can ship with no spell descriptions and allow user entry.

### Spell Type

```ts
type AuxiliaryPanzerSpellOption = AuxiliaryPanzerOptionBase & {
  type: "spell"
  level: number
  school?: string
  castingTime?: string
  range?: string
  components?: string[]
  duration?: string
  concentration?: boolean
  ritual?: boolean
  classTags?: string[]
  summary?: string
  rulesNote?: string
}
```

### Spell Grid UI

Each spell row should support:

- Name.
- Level.
- School.
- Prepared / known.
- Casting time.
- Range.
- Components.
- Duration.
- Concentration flag.
- Ritual flag.
- Short user-entered notes.
- Source tag.
- Icon.
- Favorite / pinned flag.

### Spellcasting Calculations

```txt
Spell Save DC = 8 + proficiency bonus + spellcasting ability modifier + custom bonuses
Spell Attack Bonus = proficiency bonus + spellcasting ability modifier + custom bonuses
```

Implementation notes:

- Allow manual override.
- Support multiple spellcasting classes later.
- Support pact-style slots separately if enabled.
- Support custom magic systems.

### Hades Watch Spell Grid Labels

| Standard | AUXILIARY PANZER |
|---|---|
| Spell List | Spell Grid |
| Prepared Spells | Armed Invocations |
| Known Spells | Indexed Invocations |
| Spell Slots | Charge Wells |
| Cantrips | Zero-Level Sparks |
| Ritual | Rite Flag |
| Concentration | Focus Lock |
| Spell Save DC | Ward Break Threshold |
| Spell Attack Bonus | Invocation Strike Bonus |

---

## 16. Features, Traits, Feats, and Custom Rules

Features should be short, source-tagged, editable entries. They should not copy official prose.

### Feature Categories

| Category | Use |
|---|---|
| Class Feature | From class engine and level. |
| Subclass Feature | User-entered specialization features. |
| Species Trait | Species frame traits. |
| Background Feature | Origin file features. |
| Feat | Optional feature chosen by user/table. |
| Item Feature | Magic item or special equipment property. |
| Campaign Feature | House-rule or campaign-specific benefit. |
| Custom Feature | Freeform user entry. |

### Feature UI Fields

- Name.
- Source.
- Level gained.
- Short summary.
- Rules note.
- Uses / charges.
- Reset condition.
- Tags.
- Icon.
- User-entered toggle.

### Placeholder Feature Philosophy

Seed placeholder features should say what the slot is for, not what the exact official rule says.

Example:

```json
{
  "id": "feature-class-level-1-placeholder",
  "name": "Level 1 Class Feature",
  "source": "class",
  "levelGained": 1,
  "summary": "A starting class feature slot. Enter the feature used by your table.",
  "rulesNote": "",
  "tags": ["placeholder", "class"],
  "icon": "icon://ap/feature/class"
}
```

---

## 17. Hades Watch Overlay System

The Hades Watch overlay is a presentation layer. It should not change core fantasy mechanics unless the user/admin explicitly enables campaign-specific rules.

### Overlay Modes

| Mode | Purpose |
|---|---|
| `none` | Normal fantasy sheet. |
| `hades_watch` | General Hades Watch HUD styling. |
| `chthonic_uprising` | Underworld resistance registry styling. |
| `underworld_mercenary` | Neutral fantasy dossier with panzer HUD language. |
| `black_clinic` | Asclepian Veil-inspired care/survival overlay. |
| `oracle_static` | Oracular Circuit-inspired signal/cipher overlay. |
| `labyrinth_forge` | Daedalus Foundry-inspired maker/gear overlay. |
| `styx_riot` | Styx Rats-inspired punk/graffiti overlay. |
| `cerberus_gate` | Myrmidon Grinders-inspired defender overlay. |
| `custom` | User/admin-created overlay. |

### Overlay Field Mapping

| Standard Field | Overlay Display Example |
|---|---|
| Character Name | Registered Name |
| Player Name | Handler |
| Class | Class Engine |
| Species | Species Frame |
| Background | Origin File |
| Level | Protocol Tier |
| HP | Vital Reserve |
| AC | Guard Rating |
| Initiative | First Signal |
| Speed | Movement Rate |
| Skills | Skill Matrix |
| Spells | Spell Grid |
| Features | Trait Archive |
| Inventory | Loadout Bay |
| Notes | Field Notes |
| Avatar | Avatar Forge Output |

### Faction-Themed Overlay Notes

These overlays should borrow tone and color from Hades Watch factions without forcing characters into those factions.

| Overlay | Color Direction | Flavor |
|---|---|---|
| Black Clinic | Veil green, bone white, surgical silver | Survival, recovery, care, field triage. |
| Oracle Static | Violet, cyan, black glass | Prophecy engines, ciphers, signal ghosts. |
| Cerberus Gate | Bronze, hazard gold, carbon black | Defense, fortitude, line-holding. |
| Labyrinth Forge | Forge orange, blueprint blue, black iron | Craft, tools, invention, repair. |
| Styx Riot | Spite pink, acid green, sewer black | Punk art, morale, disorder, humor. |

### Overlay Safety

- Do not imply real faction membership unless tied to the user’s Hades Watch profile.
- Keep overlay language fictional and aesthetic.
- Allow users to disable flavor labels and view standard labels at any time.

---

## 18. Avatar Forge Integration

AUXILIARY PANZER should integrate with a future Hades Watch avatar builder.

### Avatar Goals

- Let users create or attach a portrait.
- Let users create a token for virtual tabletops.
- Let species/class/background recommend visual layers.
- Let Hades Watch overlays apply frames, stamps, and HUD skins.
- Store alt text for accessibility.
- Keep avatar assets original, licensed, or user-created.

### Avatar Asset Types

| Asset Type | Purpose | Example ID |
|---|---|---|
| Portrait | Main character portrait. | `avatar://portrait/user-uuid` |
| Token | Square/circular token. | `avatar://token/user-uuid` |
| Full Body | Optional full-body display. | `avatar://fullbody/user-uuid` |
| Species Frame | Border or silhouette hint. | `avatar://frame/species-elf-moonwire` |
| Class Pose | Pose suggestion. | `avatar://pose/rogue-shadow-step` |
| Background Scene | Backdrop. | `avatar://scene/sage-library-ruin` |
| Equipment Layer | Visible gear layer. | `avatar://layer/shield-bronze` |
| HUD Frame | Hades Watch overlay frame. | `avatar://hud/oracle-static` |
| Color Palette | Avatar color set. | `avatar://palette/infernal-redline` |
| Expression | Face/expression variant. | `avatar://expression/focused` |

### Avatar Builder Data Contract

```ts
type AuxiliaryPanzerAvatarBuildRequest = {
  characterId: string
  speciesSlug?: string
  classSlug?: string
  backgroundSlug?: string
  overlayMode?: AuxiliaryPanzerOverlay["mode"]
  preferredPaletteId?: string
  requestedAssets?: {
    portrait?: boolean
    token?: boolean
    fullBody?: boolean
    frame?: boolean
  }
  userPrompt?: string
}
```

### Avatar UI Hooks

- “Open Avatar Forge” button from character dossier.
- “Use species frame” quick action.
- “Use class pose” quick action.
- “Generate token from portrait” future action.
- “Add alt text” required field before export/share.
- “Remove avatar” privacy action.
- “Asset credits” panel.

---

## 19. Sheet Themes and HUD Skins

Themes should be metadata-driven and safe to expand.

### Theme Type

```ts
type AuxiliaryPanzerTheme = {
  id: string
  slug: string
  name: string
  category: "base" | "species" | "class" | "background" | "hades_watch" | "custom"
  summary: string
  icon: string
  palette: {
    background: string
    panel: string
    text: string
    mutedText: string
    accent: string
    accent2?: string
    danger?: string
    success?: string
    border?: string
  }
  cssVariables?: Record<string, string>
  recommendedFor?: {
    speciesSlugs?: string[]
    classSlugs?: string[]
    backgroundSlugs?: string[]
    overlayModes?: string[]
  }
  accessibilityNotes?: string
  enabled: boolean
}
```

### Base Themes

| Slug | Name | Summary | Icon |
|---|---|---|---|
| `panzer-terminal` | Panzer Terminal | Default black-glass character HUD. | `icon://ap/theme/panzer-terminal` |
| `dungeon-paper` | Dungeon Paper | Clean parchment-like sheet for classic play. | `icon://ap/theme/dungeon-paper` |
| `grave-ledger` | Grave Ledger | Gothic registry with bone ink and dark panels. | `icon://ap/theme/grave-ledger` |
| `arcane-crt` | Arcane CRT | Old-web terminal glow and scanline shrine. | `icon://ap/theme/arcane-crt` |

### Class Themes

| Class | Theme Slug | Name | Icon |
|---|---|---|---|
| Barbarian | `rage-iron` | Rage Iron | `icon://ap/theme/class/barbarian` |
| Bard | `velvet-signal` | Velvet Signal | `icon://ap/theme/class/bard` |
| Cleric | `reliquary-light` | Reliquary Light | `icon://ap/theme/class/cleric` |
| Druid | `wild-root` | Wild Root | `icon://ap/theme/class/druid` |
| Fighter | `iron-vanguard` | Iron Vanguard | `icon://ap/theme/class/fighter` |
| Monk | `still-flame` | Still Flame | `icon://ap/theme/class/monk` |
| Paladin | `oath-gold` | Oath Gold | `icon://ap/theme/class/paladin` |
| Ranger | `greenwatch` | Greenwatch | `icon://ap/theme/class/ranger` |
| Rogue | `shadow-ledger` | Shadow Ledger | `icon://ap/theme/class/rogue` |
| Sorcerer | `blood-star` | Blood Star | `icon://ap/theme/class/sorcerer` |
| Warlock | `pact-static` | Pact Static | `icon://ap/theme/class/warlock` |
| Wizard | `blue-archive` | Blue Archive | `icon://ap/theme/class/wizard` |

### Hades Watch Themes

| Overlay | Theme Slug | Name | Icon |
|---|---|---|---|
| Hades Watch | `hades-watch-hud` | Hades Watch HUD | `icon://ap/theme/hades-watch` |
| Chthonic Uprising | `dead-index-registry` | Dead Index Registry | `icon://ap/theme/dead-index` |
| Black Clinic | `black-clinic` | Black Clinic | `icon://ap/theme/black-clinic` |
| Oracle Static | `oracle-static` | Oracle Static | `icon://ap/theme/oracle-static` |
| Labyrinth Forge | `labyrinth-forge` | Labyrinth Forge | `icon://ap/theme/labyrinth-forge` |
| Styx Riot | `styx-riot` | Styx Riot | `icon://ap/theme/styx-riot` |
| Cerberus Gate | `cerberus-gate` | Cerberus Gate | `icon://ap/theme/cerberus-gate` |

---

## 20. Placeholder Icon Registry

Every major option should have a placeholder icon path so engineering can render the UI before final art exists.

### Icon URI Convention

```txt
icon://ap/{category}/{slug}
```

Examples:

```txt
icon://ap/class/fighter
icon://ap/species/elf
icon://ap/background/sage
icon://ap/skill/arcana
icon://ap/equipment/weapon
icon://ap/theme/oracle-static
```

### Major Icon Categories

| Category | URI Prefix |
|---|---|
| Ability | `icon://ap/ability/` |
| Skill | `icon://ap/skill/` |
| Species | `icon://ap/species/` |
| Class | `icon://ap/class/` |
| Background | `icon://ap/background/` |
| Equipment | `icon://ap/equipment/` |
| Spell | `icon://ap/spell/` |
| Feature | `icon://ap/feature/` |
| Theme | `icon://ap/theme/` |
| Avatar | `icon://ap/avatar/` |
| Overlay | `icon://ap/overlay/` |
| Action | `icon://ap/action/` |

### Core Action Icons

| Action | Icon |
|---|---|
| New Character | `icon://ap/action/new-dossier` |
| Save Dossier | `icon://ap/action/save-dossier` |
| Export Sheet | `icon://ap/action/export-sheet` |
| Randomize | `icon://ap/action/roll-static` |
| Clone | `icon://ap/action/clone-dossier` |
| Level Up | `icon://ap/action/advance-protocol` |
| Edit Avatar | `icon://ap/action/avatar-forge` |
| Toggle Overlay | `icon://ap/action/toggle-overlay` |
| Add Custom Entry | `icon://ap/action/add-custom` |
| Delete | `icon://ap/action/delete` |

---

## 21. Random Character Generation

Randomization should be guided, editable, transparent, and non-deterministic only when the user requests it.

### Randomizer Principles

- Randomization is a prompt engine, not fate.
- Every generated choice can be edited.
- Do not optimize unless the user toggles “coherent suggestions.”
- Store the random seed if the user wants reproducible results.
- Avoid stereotypes in species/background/personality outputs.
- Keep personality prompts varied and respectful.

### Randomizer Modes

| Mode | Description |
|---|---|
| Full Static Roll | Randomize species, class, background, ability spread assignment, personality prompts, and theme. |
| Identity Only | Randomize name prompts, pronouns left user-controlled, appearance seeds, and backstory hooks. |
| Mechanics Only | Randomize species/class/background/abilities/skills/equipment. |
| Persona Only | Randomize traits, goals, bonds, flaws, allies, rivals, and tone. |
| Avatar Seed | Randomize visual palette, frame, pose, scene, and expression. |
| Hades Overlay Roll | Randomize callsign, registry stamp, HUD skin, and faction-flavored presentation. |

### Randomizer Type

```ts
type AuxiliaryPanzerRandomBuildConfig = {
  mode:
    | "full"
    | "identity"
    | "mechanics"
    | "persona"
    | "avatar"
    | "hades_overlay"
  levelRange?: {
    min: number
    max: number
  }
  allowedSpeciesSlugs?: string[]
  allowedClassSlugs?: string[]
  allowedBackgroundSlugs?: string[]
  abilityMethod?: "standard_array" | "point_spread" | "random_roll"
  coherence?: "chaotic" | "balanced" | "archetypal"
  includeSpellcasters?: boolean
  includeHadesWatchOverlay?: boolean
  seed?: string
}
```

### Random Character Output Type

```ts
type AuxiliaryPanzerRandomBuildResult = {
  characterDraft: Partial<AuxiliaryPanzerCharacter>
  rollLog: {
    seed?: string
    generatedAt: string
    choices: {
      field: string
      result: string
      method: "random" | "weighted" | "derived" | "user_config"
      notes?: string
    }[]
  }
  warnings?: string[]
}
```

### Sample Hades Watch Callsign Generator

Use for overlay only.

| d12 | Callsign Fragment |
|---:|---|
| 1 | Ash |
| 2 | Bone |
| 3 | Hex |
| 4 | Neon |
| 5 | Static |
| 6 | Gate |
| 7 | Mercy |
| 8 | Grin |
| 9 | Null |
| 10 | Thorn |
| 11 | Echo |
| 12 | Pomegranate |

Combine with a second table:

| d12 | Callsign Suffix |
|---:|---|
| 1 | Warden |
| 2 | Rat |
| 3 | Saint |
| 4 | Key |
| 5 | Lantern |
| 6 | Knife |
| 7 | Scribe |
| 8 | Moth |
| 9 | Engine |
| 10 | Ghost |
| 11 | Crown |
| 12 | Signal |

Example outputs:

- Static Moth.
- Bone Scribe.
- Mercy Engine.
- Pomegranate Ghost.

---

## 22. Personality, Backstory, and Journaling Support

The sheet should support roleplay depth without diagnosing or stereotyping the player.

### Persona Fields

```ts
type AuxiliaryPanzerPersonality = {
  traits?: string[]
  ideals?: string[]
  bonds?: string[]
  flaws?: string[]
  backstory?: string
  goals?: string[]
  allies?: string[]
  rivals?: string[]
  secrets?: string[]
  fears?: string[]
  comforts?: string[]
  quotes?: string[]
}
```

### Prompt Categories

| Category | Example Prompt |
|---|---|
| Trait | What habit makes this character recognizable in a crowd? |
| Ideal | What principle would they protect even at personal cost? |
| Bond | Who or what keeps them from disappearing into themselves? |
| Flaw | What pattern gets them into trouble? |
| Goal | What would make this journey feel worth it? |
| Ally | Who has seen them fail and stayed? |
| Rival | Who understands them too well? |
| Secret | What truth are they not ready to explain? |
| Comfort | What small ritual helps them feel real again? |

### Hades Watch Persona Labels

| Standard | AUXILIARY PANZER |
|---|---|
| Personality Trait | Signal Habit |
| Ideal | Core Vow |
| Bond | Anchor Thread |
| Flaw | Fault Line |
| Goal | Mission Hunger |
| Ally | Trusted Contact |
| Rival | Hostile Mirror |
| Secret | Redacted Entry |
| Backstory | Origin Record |

---

## 23. Export and Interoperability

AUXILIARY PANZER should be export-ready from the beginning.

### Export Formats

| Format | Purpose |
|---|---|
| JSON | Full structured backup and future API interoperability. |
| Markdown | Human-readable dossier export. |
| Print View | Browser print support. |
| PDF | Future generated printable sheet. |
| Image Card | Future shareable character card. |
| Avatar Token | Future token export. |
| Plain Text | Quick copy for chat/table notes. |

### JSON Export Requirements

- Include schema version.
- Include export timestamp.
- Include character data.
- Include user-entered custom content.
- Include license/source metadata for seeded options.
- Exclude private server-only fields.
- Optionally exclude player name if user chooses privacy mode.

Example:

```json
{
  "schemaVersion": "auxiliary-panzer-character-v1",
  "exportedAt": "2026-07-05T00:00:00.000Z",
  "character": {
    "id": "char_example",
    "characterName": "Nyra Ashgate",
    "speciesName": "Elf",
    "className": "Rogue",
    "level": 1
  },
  "privacy": {
    "playerNameIncluded": false,
    "avatarIncluded": true
  }
}
```

### Markdown Export Template

```md
# Character Dossier: {{characterName}}

**Player:** {{playerName}}
**Species:** {{speciesName}}
**Class:** {{className}} {{level}}
**Background:** {{backgroundName}}

## Ability Core

| Ability | Score | Mod |
|---|---:|---:|
| STR | {{strength}} | {{strengthMod}} |
| DEX | {{dexterity}} | {{dexterityMod}} |
| CON | {{constitution}} | {{constitutionMod}} |
| INT | {{intelligence}} | {{intelligenceMod}} |
| WIS | {{wisdom}} | {{wisdomMod}} |
| CHA | {{charisma}} | {{charismaMod}} |

## Vital Systems

- AC: {{armorClass}}
- HP: {{currentHitPoints}} / {{maxHitPoints}}
- Temp HP: {{temporaryHitPoints}}
- Initiative: {{initiative}}
- Speed: {{speed}}

## Skills

{{skillList}}

## Attacks

{{attackList}}

## Spell Grid

{{spellList}}

## Trait Archive

{{featureList}}

## Persona Log

{{personality}}

## Field Notes

{{notes}}
```

---

## 24. Website Architecture Recommendations

### Route Structure

```txt
src/app/arcane-tools/
  auxiliary-panzer/
    page.tsx
    builder/
      page.tsx
    characters/
      page.tsx
    characters/[id]/
      page.tsx
    characters/[id]/edit/
      page.tsx
    characters/[id]/export/
      page.tsx
```

### Component Structure

```txt
src/components/arcane-tools/auxiliary-panzer/
  AuxiliaryPanzerShell.tsx
  AuxiliaryPanzerNav.tsx
  CharacterDossierCard.tsx
  CharacterBuilderWizard.tsx
  BuildStepIdentity.tsx
  BuildStepSpecies.tsx
  BuildStepClass.tsx
  BuildStepBackground.tsx
  BuildStepAbilities.tsx
  BuildStepSkills.tsx
  BuildStepVitalSystems.tsx
  BuildStepLoadout.tsx
  BuildStepSpells.tsx
  BuildStepTraits.tsx
  BuildStepPersona.tsx
  BuildStepAvatar.tsx
  BuildStepTheme.tsx
  CharacterSheetView.tsx
  AbilityCorePanel.tsx
  SkillMatrixPanel.tsx
  SaveLatticePanel.tsx
  LoadoutBayPanel.tsx
  SpellGridPanel.tsx
  TraitArchivePanel.tsx
  PersonaLogPanel.tsx
  AvatarForgePanel.tsx
  ExportSheetPanel.tsx
```

### Library Structure

```txt
src/lib/arcane-tools/auxiliary-panzer/
  types.ts
  schema.ts
  calculations.ts
  randomizer.ts
  exports.ts
  icons.ts
  themes.ts
  seed-data/
    species.ts
    classes.ts
    backgrounds.ts
    skills.ts
    proficiencies.ts
    equipment.ts
    themes.ts
```

### Server Actions

```txt
src/lib/actions/auxiliary-panzer.ts
```

Suggested actions:

```ts
createAuxiliaryPanzerCharacterAction()
updateAuxiliaryPanzerCharacterAction()
deleteAuxiliaryPanzerCharacterAction()
cloneAuxiliaryPanzerCharacterAction()
randomizeAuxiliaryPanzerCharacterAction()
exportAuxiliaryPanzerCharacterAction()
updateAuxiliaryPanzerAvatarAction()
```

### Access Control

- Users must be authenticated to save characters.
- Public browsing of the tool landing page can be allowed if site policy allows.
- Character records should be private by default.
- Sharing should be opt-in and future-scoped.
- Admins should not need routine access to private character notes except for moderation/security workflows defined by site policy.

---

## 25. Database / Prisma Blueprint

This is a suggested implementation blueprint. Adapt names to the existing schema.

```prisma
model AuxiliaryPanzerCharacter {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  characterName String
  playerName    String?

  speciesId      String?
  speciesName    String?
  classId        String?
  className      String?
  subclassName   String?
  backgroundId   String?
  backgroundName String?

  level            Int      @default(1)
  experiencePoints Int?
  alignment        String?
  pronouns         String?
  age              String?
  height           String?
  weight           String?
  appearanceNotes  String?

  abilityGenerationMethod String @default("manual")
  abilityScoresJson       Json
  proficiencyBonus        Int    @default(2)

  savingThrowProficiencies Json?
  skillProficiencies       Json?

  armorClass        Int?
  initiative        Int?
  speed             Int?
  maxHitPoints      Int?
  currentHitPoints  Int?
  temporaryHitPoints Int?
  hitDice           String?

  sensesJson        Json?
  languagesJson     Json?
  proficienciesJson Json?
  toolsJson         Json?

  attacksJson       Json?
  equipmentJson     Json?
  currencyJson      Json?

  classFeaturesJson      Json?
  speciesTraitsJson      Json?
  backgroundFeaturesJson Json?
  featsJson              Json?

  spellcastingJson Json?
  personalityJson  Json?
  overlayJson      Json?
  avatarJson       Json?

  notes String?

  isArchived Boolean @default(false)
  isPublic   Boolean @default(false)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
  @@index([classId])
  @@index([speciesId])
}
```

### Option Catalog Model

The first implementation can keep seed data in TypeScript. A future admin-editable catalog can use a model like:

```prisma
model AuxiliaryPanzerOption {
  id          String   @id @default(cuid())
  slug        String
  type        String
  name        String
  summary     String
  icon        String?
  dataJson    Json?
  source      String   @default("seed")
  licenseTag  String   @default("generic")
  enabled     Boolean  @default(true)
  sortOrder   Int      @default(0)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([type, slug])
  @@index([type])
}
```

### Avatar Asset Model

```prisma
model AuxiliaryPanzerAvatarAsset {
  id          String   @id @default(cuid())
  slug        String   @unique
  type        String
  name        String
  summary     String?
  uri         String
  icon        String?
  licenseTag  String   @default("original")
  credit      String?
  enabled     Boolean  @default(true)
  dataJson    Json?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([type])
}
```

---

## 26. Validation Rules

Validation should prevent broken sheets while allowing homebrew flexibility.

### Required Fields for Saving a Draft

- `characterName`
- `level`
- `abilityScores`
- `abilityGenerationMethod`

### Required Fields for Marking Complete

- `characterName`
- `speciesName` or custom species entry.
- `className` or custom class entry.
- `level`.
- All six ability scores.
- Proficiency bonus.
- Max HP or explicit “unset” acknowledgement.
- AC or explicit “unset” acknowledgement.
- At least one save state for skills/saves.

### Numeric Bounds

Suggested soft bounds:

| Field | Suggested Bound |
|---|---|
| Level | 1–20 by default; custom campaigns may override. |
| Ability Score | 1–30 by default; warn outside 3–20 at low levels. |
| HP | 0+ |
| AC | 0+ |
| Speed | 0+ |
| Currency | 0+ |
| Equipment Quantity | 0+ |

### Warnings, Not Blocks

Warn when:

- No class selected.
- No species selected.
- Ability score is unusually low/high.
- HP is empty.
- Spellcasting is active but spellcasting ability is empty.
- Prepared spells exceed a campaign-configured limit.
- Equipment-derived AC conflicts with manual AC.
- Avatar image has no alt text.

---

## 27. Accessibility Requirements

AUXILIARY PANZER must remain usable without the aesthetic layer.

### Required

- All HUD panels must have semantic headings.
- All form fields must have labels.
- Icons must have text labels or accessible names.
- Avatar images must support alt text.
- Color cannot be the only indicator of proficiency, warning, or state.
- Themes must meet contrast goals.
- Keyboard navigation must work through the full builder.
- Drag-and-drop ability assignment must have non-drag alternatives.
- Random roll results must be presented in text, not just animation.
- Motion effects must respect reduced-motion preferences.
- Exported Markdown should be readable without styling.

### Recommended

- “Plain Sheet Mode” toggle.
- “Standard Labels” toggle.
- “Large Text HUD” option.
- Collapsible sections with saved preferences.
- Mobile-first table view for combat/session reference.

---

## 28. Privacy and Moderation

Characters can contain personal writing. Treat them as private creative documents.

### Defaults

- Character dossiers are private by default.
- Sharing is disabled until explicitly implemented.
- Player name can be omitted.
- Avatar upload should be removable.
- Export should offer privacy options.
- Admin-visible moderation should follow existing site policy.

### User Content Fields

The following may contain sensitive or personal writing:

- Backstory.
- Notes.
- Secrets.
- Fears.
- Personality.
- Custom features.
- Custom spells.
- Avatar alt text.

### Recommended Privacy Copy

```txt
Your character dossier may include personal creative writing. Keep it private unless you intentionally export or share it.
```

---

## 29. Hades Watch Landing Page Copy

Use this as polished website copy for the future tool page.

```md
# AUXILIARY PANZER

**Character forge. Dossier console. Avatar-linked sheet builder.**

AUXILIARY PANZER builds fantasy tabletop characters inside a Hades Watch myth-tech HUD. Start from a blank sheet, follow the guided build console, or roll a character out of the static and edit every signal by hand.

Track ability scores, class, species, background, skills, saves, HP, armor, attacks, spellcasting, traits, inventory, personality, notes, and avatar presentation. Keep the sheet clean for normal tabletop play, or switch on a Hades Watch overlay for underworld registry styling.

This is not a rulebook replacement and it does not include proprietary sourcebook text. It is a private character dossier tool for organizing your own tabletop characters, custom content, and campaign notes.

Open the Build Console. Choose a Species Frame. Install a Class Engine. Light the Ability Core. Save the dossier before the dungeon notices you.
```

### Landing Page CTA Labels

- `Open Build Console`
- `Create New Dossier`
- `Roll From Static`
- `View Saved Characters`
- `Import Manual Sheet`
- `Enter Avatar Forge`

---

## 30. Sheet Presentation Copy

### Empty State

```txt
No character dossiers found.

The registry is quiet. Open the Build Console to forge a new sheet, or roll from static and let the first signal choose a shape.
```

### Save Success

```txt
Dossier saved. The character is now indexed in AUXILIARY PANZER.
```

### Randomizer Success

```txt
Static resolved into a playable draft. Review every field before you trust the signal.
```

### Licensing Reminder

```txt
AUXILIARY PANZER stores your character data but does not provide official rulebook text. Add custom details only from sources you have permission to use.
```

### Avatar Reminder

```txt
Avatar assets should be original, licensed, or user-created. Add alt text before exporting or sharing.
```

---

## 31. Export-Ready Seed Data Bundle

This bundle is a compact implementation seed outline. It can be split into separate TypeScript files later.

```ts
export const AUXILIARY_PANZER_META = {
  slug: "auxiliary-panzer",
  name: "AUXILIARY PANZER",
  route: "/arcane-tools/auxiliary-panzer",
  builderRoute: "/arcane-tools/auxiliary-panzer/builder",
  tagline: "Character forge. Dossier console. Avatar-linked sheet builder.",
  summary:
    "A Hades Watch Arcane Tool for building, saving, editing, randomizing, and presenting fantasy tabletop characters.",
  icon: "icon://ap/tool/auxiliary-panzer",
  safetyLabel:
    "Character sheet builder only. Not an official rulebook replacement. No proprietary rulebook text included.",
}

export const AUXILIARY_PANZER_ABILITIES = [
  { slug: "strength", name: "Strength", abbr: "STR", hudLabel: "Force Core", icon: "icon://ap/ability/strength" },
  { slug: "dexterity", name: "Dexterity", abbr: "DEX", hudLabel: "Reflex Core", icon: "icon://ap/ability/dexterity" },
  { slug: "constitution", name: "Constitution", abbr: "CON", hudLabel: "Vital Core", icon: "icon://ap/ability/constitution" },
  { slug: "intelligence", name: "Intelligence", abbr: "INT", hudLabel: "Logic Core", icon: "icon://ap/ability/intelligence" },
  { slug: "wisdom", name: "Wisdom", abbr: "WIS", hudLabel: "Instinct Core", icon: "icon://ap/ability/wisdom" },
  { slug: "charisma", name: "Charisma", abbr: "CHA", hudLabel: "Signal Core", icon: "icon://ap/ability/charisma" },
]

export const AUXILIARY_PANZER_DEFAULT_SPREAD = [15, 14, 13, 12, 10, 8]

export const AUXILIARY_PANZER_PROFICIENCY_BY_LEVEL = [
  { minLevel: 1, maxLevel: 4, bonus: 2 },
  { minLevel: 5, maxLevel: 8, bonus: 3 },
  { minLevel: 9, maxLevel: 12, bonus: 4 },
  { minLevel: 13, maxLevel: 16, bonus: 5 },
  { minLevel: 17, maxLevel: 20, bonus: 6 },
]
```

### Species Seed Compact

```ts
export const AUXILIARY_PANZER_SPECIES = [
  { slug: "human", name: "Human", summary: "Adaptable folk shaped by ambition, community, and circumstance.", icon: "icon://ap/species/human", defaultSpeed: 30 },
  { slug: "elf", name: "Elf", summary: "Long-lived wanderers with keen senses and old memory.", icon: "icon://ap/species/elf", defaultSpeed: 30 },
  { slug: "dwarf", name: "Dwarf", summary: "Stubborn makers, delvers, and oath-keepers with deep roots.", icon: "icon://ap/species/dwarf", defaultSpeed: 25 },
  { slug: "halfling", name: "Halfling", summary: "Small, steady travelers with quiet courage and sharp instincts.", icon: "icon://ap/species/halfling", defaultSpeed: 25 },
  { slug: "gnome", name: "Gnome", summary: "Clever tinkerers and odd scholars with restless curiosity.", icon: "icon://ap/species/gnome", defaultSpeed: 25 },
  { slug: "orc-blooded", name: "Orc-Blooded", summary: "Powerful descendants of hard-surviving clans and border legends.", icon: "icon://ap/species/orc-blooded", defaultSpeed: 30 },
  { slug: "infernal-blooded", name: "Infernal-Blooded", summary: "Marked by underworld fire, old bargains, or strange ancestry.", icon: "icon://ap/species/infernal-blooded", defaultSpeed: 30 },
  { slug: "celestial-blooded", name: "Celestial-Blooded", summary: "Touched by luminous inheritance, omen, or sacred myth.", icon: "icon://ap/species/celestial-blooded", defaultSpeed: 30 },
  { slug: "drakekin", name: "Drakekin", summary: "Scale-marked folk carrying draconic echoes and elemental presence.", icon: "icon://ap/species/drakekin", defaultSpeed: 30 },
  { slug: "automaton-soul", name: "Automaton-Soul", summary: "Constructed or awakened beings with memory, will, and mystery.", icon: "icon://ap/species/automaton-soul", defaultSpeed: 30 },
  { slug: "custom-species", name: "Custom Species", summary: "User-entered ancestry, lineage, people, or origin.", icon: "icon://ap/species/custom" },
]
```

### Class Seed Compact

```ts
export const AUXILIARY_PANZER_CLASSES = [
  { slug: "barbarian", name: "Barbarian", hitDie: "d12", spellcastingType: "none", summary: "A primal warrior powered by fury, endurance, and instinct.", icon: "icon://ap/class/barbarian" },
  { slug: "bard", name: "Bard", hitDie: "d8", spellcastingType: "full", spellcastingAbility: "charisma", summary: "A performer-scholar whose art, story, and charm alter the field.", icon: "icon://ap/class/bard" },
  { slug: "cleric", name: "Cleric", hitDie: "d8", spellcastingType: "full", spellcastingAbility: "wisdom", summary: "A divine channeler shaped by faith, oath, mystery, or sacred service.", icon: "icon://ap/class/cleric" },
  { slug: "druid", name: "Druid", hitDie: "d8", spellcastingType: "full", spellcastingAbility: "wisdom", summary: "A nature-bonded mystic drawing power from wild cycles and old earth.", icon: "icon://ap/class/druid" },
  { slug: "fighter", name: "Fighter", hitDie: "d10", spellcastingType: "none", summary: "A disciplined combatant trained in arms, armor, and battlefield control.", icon: "icon://ap/class/fighter" },
  { slug: "monk", name: "Monk", hitDie: "d8", spellcastingType: "none", summary: "A focused martial adept who channels body, breath, and discipline.", icon: "icon://ap/class/monk" },
  { slug: "paladin", name: "Paladin", hitDie: "d10", spellcastingType: "half", spellcastingAbility: "charisma", summary: "An oath-driven champion empowered by conviction and protective force.", icon: "icon://ap/class/paladin" },
  { slug: "ranger", name: "Ranger", hitDie: "d10", spellcastingType: "half", spellcastingAbility: "wisdom", summary: "A pathfinder, hunter, and border guardian skilled in terrain and threats.", icon: "icon://ap/class/ranger" },
  { slug: "rogue", name: "Rogue", hitDie: "d8", spellcastingType: "none", summary: "A precise operative using stealth, skill, timing, and opportunity.", icon: "icon://ap/class/rogue" },
  { slug: "sorcerer", name: "Sorcerer", hitDie: "d6", spellcastingType: "full", spellcastingAbility: "charisma", summary: "A spellcaster whose magic comes from bloodline, event, or inner spark.", icon: "icon://ap/class/sorcerer" },
  { slug: "warlock", name: "Warlock", hitDie: "d8", spellcastingType: "pact", spellcastingAbility: "charisma", summary: "A pact-bound occultist drawing power from a strange patron or source.", icon: "icon://ap/class/warlock" },
  { slug: "wizard", name: "Wizard", hitDie: "d6", spellcastingType: "full", spellcastingAbility: "intelligence", summary: "A learned arcanist who studies, records, and shapes formal magic.", icon: "icon://ap/class/wizard" },
  { slug: "custom-class", name: "Custom Class", hitDie: "custom", spellcastingType: "custom", summary: "User-entered class, archetype, or campaign-specific role.", icon: "icon://ap/class/custom" },
]
```

### Background Seed Compact

```ts
export const AUXILIARY_PANZER_BACKGROUNDS = [
  { slug: "acolyte", name: "Acolyte", summary: "Raised or trained around ritual, doctrine, temple work, or sacred duty.", icon: "icon://ap/background/acolyte" },
  { slug: "artisan", name: "Artisan", summary: "A maker, craftsperson, guild worker, or trade specialist.", icon: "icon://ap/background/artisan" },
  { slug: "criminal", name: "Criminal", summary: "A survivor of illicit networks, hidden routes, and dangerous contacts.", icon: "icon://ap/background/criminal" },
  { slug: "entertainer", name: "Entertainer", summary: "A performer, storyteller, athlete, musician, or public persona.", icon: "icon://ap/background/entertainer" },
  { slug: "folk-hero", name: "Folk Hero", summary: "A local figure known for standing up when others could not.", icon: "icon://ap/background/folk-hero" },
  { slug: "hermit", name: "Hermit", summary: "A secluded seeker shaped by isolation, discovery, or retreat.", icon: "icon://ap/background/hermit" },
  { slug: "noble", name: "Noble", summary: "Born or adopted into status, obligation, inheritance, or court politics.", icon: "icon://ap/background/noble" },
  { slug: "outlander", name: "Outlander", summary: "A traveler of wild roads, borderlands, ruins, or distant settlements.", icon: "icon://ap/background/outlander" },
  { slug: "sage", name: "Sage", summary: "A researcher, archivist, apprentice, scholar, or keeper of records.", icon: "icon://ap/background/sage" },
  { slug: "sailor", name: "Sailor", summary: "A deckhand, navigator, river-runner, or worker of ships and ports.", icon: "icon://ap/background/sailor" },
  { slug: "soldier", name: "Soldier", summary: "A veteran of patrols, militias, campaigns, or organized defense.", icon: "icon://ap/background/soldier" },
  { slug: "urchin", name: "Urchin", summary: "A streetwise survivor raised among alleys, rooftops, markets, or ruins.", icon: "icon://ap/background/urchin" },
  { slug: "custom-background", name: "Custom Background", summary: "User-entered origin file or campaign-specific background.", icon: "icon://ap/background/custom" },
]
```

---

## 32. Suggested MVP Scope

The first implementation should avoid overbuilding. Recommended MVP:

### MVP Must-Have

- Landing page.
- Authenticated saved characters.
- Character list.
- Create/edit/delete character.
- Core schema fields.
- Ability score entry and modifier calculation.
- Standard array / point spread / manual mode.
- Species/class/background selection from seed catalogs.
- Skills and saving throws.
- HP/AC/initiative/speed.
- Attacks.
- Equipment.
- Features/traits.
- Spellcasting section with user-entered spells.
- Personality and notes.
- Hades Watch overlay toggle.
- Theme selection.
- Avatar URL/upload placeholder fields.
- JSON export.
- Markdown export.
- Licensing/safety copy.

### MVP Can Wait

- Full avatar generator.
- PDF generation.
- Public sharing.
- Admin-editable option catalogs.
- Campaign manager.
- Party manager.
- Encounter tools.
- Official rules imports.
- VTT token export.
- Complex multiclass automation.
- Marketplace/content packs.

---

## 33. Future Expansion Ideas

### Character Collections

- Campaign folders.
- Party dashboards.
- NPC folders.
- Archived characters.
- Favorite/pinned characters.

### Campaign Profiles

- House-rule settings.
- Point-buy config.
- Level cap.
- allowed species/classes/backgrounds.
- Custom languages/proficiencies.
- Optional rules toggles.
- DM/admin shared templates.

### Progression

- Level-up wizard.
- HP roll logs.
- Feature unlock reminders.
- Spell prep review.
- ASI/feat notes without proprietary text.
- Change history.

### Table Mode

- Mobile-first combat/session view.
- Big HP controls.
- Pinned attacks.
- Pinned spells.
- Conditions notes.
- Resource trackers.
- Rest buttons.

### Hades Watch Integration

- Profile dossier widget showing favorite AUXILIARY PANZER character.
- Badge for first saved character.
- Badge for first avatar-linked sheet.
- Arcane Tools dashboard.
- Chthonic Uprising overlay unlocks tied to faction standing.
- Dead Index-styled export stamp.
- Optional private “operative fantasy AU” profile panel.

### Avatar Forge Expansion

- Species-specific silhouettes.
- Class poses.
- Background scenes.
- Gear layers.
- Token frame export.
- Hades Watch HUD stickers.
- Accessibility alt-text helper.

---

## 34. Testing Checklist

### Functional Tests

- Create a character with minimum draft fields.
- Complete a character with all required fields.
- Edit and resave.
- Delete and confirm removal.
- Clone and confirm new ID.
- Change level and recalculate proficiency bonus.
- Generate ability modifiers correctly.
- Assign standard array values.
- Use point spread values exactly once.
- Roll random ability scores and store roll log.
- Add/remove skill proficiency.
- Add/remove saving throw proficiency.
- Add attack.
- Add equipment.
- Add spell.
- Add custom feature.
- Toggle Hades Watch overlay.
- Change theme.
- Add avatar metadata.
- Export JSON.
- Export Markdown.

### Safety / Licensing Tests

- Confirm no proprietary rule text is seeded.
- Confirm subclass descriptions are not seeded.
- Confirm spell descriptions are empty, user-entered, or verified open.
- Confirm licensing reminder appears near custom content entry.
- Confirm real-world weapons guidance is not present.
- Confirm avatar asset upload includes original/licensed reminder.

### Accessibility Tests

- Full builder works by keyboard.
- Screen reader labels exist for all inputs.
- Icons have text labels.
- Color is not the only state indicator.
- Reduced motion respected.
- Plain Sheet Mode works.
- Exported Markdown is readable.

### Privacy Tests

- User A cannot access User B’s character.
- Character list only shows current user’s records.
- Private notes are not exposed through public routes.
- Export privacy toggles work.
- Avatar removal works.

---

## 35. Cursor Engineering Handoff Prompt

Use this copy/paste prompt for a future engineering agent.

```txt
You are working in the Hades Watch Next.js/Prisma/PostgreSQL repo.

Implement the first MVP of the Hades Watch Arcane Tool: AUXILIARY PANZER.

Use docs/arcane-tools/AUXILIARY_PANZER_CHARACTER_BUILDER.md as the source of truth.

Goal:
Build a private fantasy tabletop character sheet builder with Hades Watch cyberpunk-gothic presentation, generic 5e-style sheet structures, avatar metadata hooks, and export-ready data.

Important guardrails:
- Do not copy proprietary rulebook text.
- Do not seed proprietary subclass text, spell descriptions, monster text, setting content, or official art.
- Keep seed options concise, generic, original, and implementation-oriented.
- Support user-entered custom content.
- No real-world weapons procurement, violence instructions, or unsafe tactical guidance.
- Fantasy combat stats are fictional tabletop mechanics only.
- Do not modify .env.
- Do not erase existing production users.

MVP requirements:
1. Add routes:
   - /arcane-tools/auxiliary-panzer
   - /arcane-tools/auxiliary-panzer/builder
   - /arcane-tools/auxiliary-panzer/characters
   - /arcane-tools/auxiliary-panzer/characters/[id]
   - /arcane-tools/auxiliary-panzer/characters/[id]/edit
   - /arcane-tools/auxiliary-panzer/characters/[id]/export

2. Add Prisma model for AuxiliaryPanzerCharacter or equivalent.
   - Store structured sections as JSON where appropriate.
   - Records belong to a User.
   - Characters are private by default.

3. Add TypeScript types, Zod schemas, calculations, seed data, and server actions under:
   - src/lib/arcane-tools/auxiliary-panzer/
   - src/lib/actions/auxiliary-panzer.ts

4. Add seed data:
   - abilities
   - species
   - classes
   - backgrounds
   - skills
   - basic proficiency categories
   - themes
   - placeholder icon paths

5. Build UI components:
   - builder wizard
   - character sheet view
   - ability core
   - skill matrix
   - save lattice
   - loadout bay
   - spell grid
   - trait archive
   - persona log
   - avatar forge placeholder
   - export panel

6. Implement:
   - create/edit/delete/clone
   - ability modifier calculation
   - standard array / point spread / manual ability modes
   - random roll helper if feasible
   - proficiency bonus by level
   - private character list
   - JSON export
   - Markdown export
   - Hades Watch overlay toggle
   - theme selection

7. Add licensing/safety copy in the UI:
   - Not an official rulebook replacement.
   - No proprietary sourcebook text included.
   - Custom entries should only include content users have permission to use.
   - Fantasy combat stats are fictional gameplay mechanics only.

8. Run checks:
   npm run lint
   npm run build

If schema changed:
   npm run db:generate
   create migration if required
   npm run db:deploy

Do not commit generated .next files.
```

---

## 36. Canonical One-Line Summary

**AUXILIARY PANZER is a Hades Watch Arcane Tool that turns fantasy tabletop character creation into a private myth-tech dossier console: build the sheet, forge the avatar, skin the HUD, export the record, and keep the rules text clean.**

