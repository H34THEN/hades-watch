# Hades Watch Website Integration Brief — CIRCE Mood Tracking + Regulation Tool

**Prepared for:** Hades Watch website design / engineering agent  
**Purpose:** Summarize the CIRCE system we designed and built so the same core functionality can be integrated into the Hades Watch website as a private mood tracking, body tracking, pattern review, and regulation tool.  
**Recommended use:** Give this document to the web design agent. They can use it to create the next Cursor engineering handoff prompt for the Hades Watch site.

---

## 1. Executive Summary

CIRCE is a local-first emotional regulation companion built first for the SenseCAP Watcher device and then planned for Android and web. It is not a diagnosis tool, therapy replacement, crisis tool, or social feed. It is a private, body-first emotional telemetry system that helps the user notice physical sensations, select emotional tones, choose colors, save entries, review patterns, and use regulation tools.

The Hades Watch website version should preserve the same core experience:

1. **Start with the body.**
2. **Name sensations without judgment.**
3. **Select intensity and emotional tone.**
4. **Choose a mood color.**
5. **Save a private entry.**
6. **Receive a gentle reflection.**
7. **Review today/week/all entries.**
8. **Explore patterns and body map summaries.**
9. **Use regulation tools when needed.**
10. **Keep everything private, consent-based, and non-diagnostic.**

The web version can be richer than the circular device because it has more screen space. It should still keep the CIRCE design language: dark cyberpunk Hades Watch HUD, magenta + terminal green accents, readable panels, companion-language copy, and no clinical/gamified shame.

---

## 2. Core CIRCE Identity

### Name

**CIRCE**

### Role

CIRCE is an emotional regulation companion and private memory system.

### Personality

CIRCE should feel:

- calm
- observant
- emotionally safe
- local-first
- nonjudgmental
- privacy-protective
- mythic / oracle-like
- cyberpunk terminal companion
- Hades Watch aligned

### CIRCE should sound like this

- “Start with the body.”
- “No need to decide what it means yet.”
- “This is only an observation.”
- “I saved this with you.”
- “Quiet records are allowed.”
- “Only you decide what this color means.”
- “Your body has been heard.”
- “You can regulate now, review later, or go home.”

### CIRCE should not sound like this

Avoid:

- “You are anxious.”
- “This proves…”
- “This symptom means…”
- “You failed to check in.”
- “You broke your streak.”
- “You should calm down.”
- “This color means depression.”
- diagnosis language
- medical certainty
- shame
- forced positivity
- gamified pressure

---

## 3. Current CIRCE Device Feature Set We Built

The SenseCAP Watcher firmware reached **CIRCE Standalone MVP RC1**, then UI polish, hardware sign-off, static HUD background work, and daily trial readiness.

### Completed / built systems

- Body-first check-in
- Body area selection
- Body sensation selection
- Intensity selection
- Emotional tone selection
- Mood color picker
- Color trait derivation
- Save / review / delete
- Local `.JSN` storage under `/sdcard/CIRCE`
- Manual time/date folders
- Diagnostics / TEST SAVE
- Neon Terminal theme
- Home slot-wheel / single-focus selector
- Reflection Engine
- Recent Pattern Reflection
- Memory Timeline
- Pattern Recognition
- Regulation Library
- Optional voice cues
- Camera Memory scaffold with unavailable fallback
- Daily Companion home feed
- Body Heat Map
- Centered status banners
- Triple-press Home shortcut
- UI file map
- Screen capture guide
- Home static HUD background pipeline
- Hardware-signed RC1 tag

### Device architecture choices that should carry to web

The website does not need rotary-button logic, but it should preserve the interaction philosophy:

- One clear primary action at a time.
- Avoid cluttered scroll panels when the user is making a selection.
- Use strong visual blocks behind text.
- Critical statuses should be central and readable, not hidden at the bottom.
- Make review, patterns, body map, regulation, and settings easy to find.
- Every flow must have a way back home.
- Saving should happen before optional photo or later add-ons.
- A failed optional feature must not break the saved entry.

---

## 4. Website Integration Goal

Add CIRCE to Hades Watch as a private mood tracking and regulation tool.

Suggested product framing:

> **CIRCE is your private emotional telemetry companion inside Hades Watch. Track body sensations, colors, emotions, and patterns. Use regulation tools. Review your local/private records.**

The web version should be standalone and useful on its own, while future-proofed for:

- CIRCE device sync
- Android app sync
- Magic Mirror visualization
- Hades Watch profile integrations, only if explicitly enabled
- export/import
- optional local AI reflection later

---

## 5. Suggested Website Placement

The website agent should choose the final route based on Hades Watch routing conventions, but recommended options are:

### Private user tool route

```txt
/circe
```

or:

```txt
/tools/circe
```

### Community-integrated but private route

```txt
/community/circe
```

### Profile-private route

```txt
/me/circe
```

Preferred: keep CIRCE entries private by default and separate from public character/profile content.

---

## 6. Recommended Web Routes

Use the current Hades Watch stack conventions, likely Next.js / TypeScript / Tailwind / Prisma / Auth.js or similar.

Suggested routes:

```txt
/circe
/circe/check-in
/circe/check-in/body
/circe/check-in/sensation
/circe/check-in/intensity
/circe/check-in/tone
/circe/check-in/color
/circe/check-in/ready
/circe/reflection/:entryId
/circe/review
/circe/review/today
/circe/review/week
/circe/review/all
/circe/review/:entryId
/circe/patterns
/circe/body-map
/circe/regulate
/circe/regulate/breathing
/circe/regulate/body-anchor
/circe/regulate/54321
/circe/regulate/sensory-reset
/circe/regulate/bilateral-tap
/circe/settings
/circe/settings/privacy
/circe/settings/export
/circe/device
```

The phone/desktop website can use full page routes or modal/step flows. The key is persistence through the experience: the user should not lose partial check-in state by navigating between steps.

---

## 7. Core User Flow — Check-In

### Flow

```txt
Home
→ Body Check-In
→ Body Area
→ Body Sensation
→ Intensity
→ Emotional Tone
→ Mood Color
→ Optional Note
→ Entry Ready
→ Save
→ Reflection
→ Review / Regulate / Add Photo / Home
```

### Persistence requirement

The check-in flow should preserve partial state between steps. On web, use one or more of:

- React state for in-flow
- server action draft
- localStorage draft
- database draft record
- URL-safe step state only for non-sensitive UI state

Recommended: use an in-progress local draft object stored client-side until save, then persisted server-side on Save.

### Draft state should include

```ts
type CirceCheckInDraft = {
  bodyArea?: string
  bodySensation?: string
  intensity?: number
  emotionalTone?: string
  secondaryEmotionTags?: string[]
  colorHex?: string
  colorTraits?: CirceColorTraits
  note?: string
}
```

### Save rule

Save must happen before optional Photo Memory or device sync actions.

If optional systems fail, the entry remains saved.

---

## 8. Home / Daily Companion

The Home screen should be the entry point to CIRCE. It should be private, calm, and actionable.

### Home should show

- CIRCE identity
- Daily Companion line
- Today’s entry count
- quick action: Start Body Check-In
- quick action: Regulate
- quick action: Review
- optional summary: most repeated body area today/week
- optional summary: last saved reflection
- path to Patterns
- path to Body Map
- path to Settings

### Example copy

```txt
CIRCE
Ready when you are.
Start with the body.
```

```txt
No entry yet today.
Quiet records are allowed.
```

```txt
3 entries today.
Your body has been heard.
```

```txt
Regulation recorded today.
You returned to support.
```

### Web design suggestion

Use Hades Watch cyberpunk HUD cards/panels:

- large primary panel for Daily Companion
- strong CTA for Body Check-In
- smaller panels for Review / Regulate / Patterns / Body Map
- magenta highlight for active action
- terminal green for system/ready state
- near-black background

---

## 9. Body Tracking

### Body areas to seed

Seed the website with these body areas:

```txt
Head
Eyes
Jaw
Throat
Chest
Shoulders
Arms
Hands
Stomach
Hips
Legs
Feet
Whole Body
Somewhere Else
Not Sure
Skip
```

Optional expanded body areas for web:

```txt
Forehead
Temples
Neck
Upper Back
Lower Back
Ribs
Heart Area
Solar Plexus
Pelvis
Knees
Calves
Ankles
Skin
Breath
```

### Body sensations to seed

Seed the website with these sensations:

```txt
Tight
Heavy
Light
Warm
Cold
Numb
Buzzing
Tingling
Pressure
Sharp
Dull
Restless
Floating
Empty
Full
Burning
Clenched
Fluttering
Hollow
Sore
Tender
Electric
Blocked
Open
Not Sure
Skip
```

### Interaction choices

On the device, we moved to single-focus selectors because the display is tiny. On web, use one of these:

- grouped chips
- large selectable cards
- command-list selector
- search + chips for long lists

Do not make the body area selection feel clinical. It should feel like choosing a signal.

---

## 10. Intensity Tracking

### Device version

Intensity is a simple 0–10 selection.

### Website version

Use:

- large slider
- visible number
- labels without clinical framing

Suggested labels:

```txt
0 — not present
1–3 — quiet
4–6 — noticeable
7–8 — strong
9–10 — very strong
```

Avoid pain-only language unless the user explicitly chooses pain as a sensation.

---

## 11. Emotional Tone

### Device MVP tones

The device used a focused set:

```txt
Unknown
Calm
Focused
Tired
Stressed
Tense
Overwhelmed
Numb
Sad
Angry
Hopeful
Safe
Unsettled
Skip
```

### Website should support more extensive options

Seed a larger emotion set. The user also has or plans a 3-level emotion taxonomy spreadsheet:

```txt
emotion_taxonomy_3_level_tracker.xlsx
```

The website agent should support importing or seeding a layered taxonomy with:

- L1 broad emotion family
- L2 subcategory
- L3 granular insight
- optional color association placeholder

### Recommended initial L1 groups

```txt
Calm / Safe
Joy / Interest
Energy / Activation
Sadness / Grief
Anger / Boundary
Fear / Anxiety
Shame / Self-Conscious
Disconnection / Numbness
Stress / Overwhelm
Confusion / Uncertainty
Care / Connection
Body-Led / Unknown
```

### Recommended initial tone options

```txt
Calm
Safe
Grounded
Focused
Hopeful
Curious
Content
Tender
Connected
Excited
Energized
Restless
Tired
Drained
Numb
Distant
Sad
Lonely
Grieving
Angry
Irritated
Frustrated
Tense
Stressed
Overwhelmed
Anxious
Afraid
Unsettled
Embarrassed
Guilty
Ashamed
Confused
Not Sure
Skip
```

### Web interaction

Use grouped chips or expandable groups:

1. Choose broad family.
2. Choose specific tone.
3. Optionally add secondary tags.

MVP can use one primary emotional tone plus optional secondary tags.

---

## 12. Mood Color Picker

The color system is one of CIRCE’s strongest identity features.

### Device version

- touch color field
- X → hue
- Y → brightness/value
- fixed saturation
- live hex
- preview orb
- trait derivation
- presets
- review displays color traits

### Website version should include

- large color field
- live preview
- hex input
- presets
- optional manual HEX entry
- derived traits
- accessible text labels
- no implied universal emotion meaning

### Color presets to seed

```json
[
  { "label": "CYAN", "hex": "#7DF9FF" },
  { "label": "GREEN", "hex": "#68D391" },
  { "label": "RED", "hex": "#F56565" },
  { "label": "GRAY", "hex": "#A0AEC0" },
  { "label": "YELLOW", "hex": "#F6E05E" },
  { "label": "PINK", "hex": "#F687B3" },
  { "label": "PURPLE", "hex": "#B794F4" },
  { "label": "SLATE", "hex": "#4A5568" }
]
```

### Derived color traits

Store:

```txt
color_hex
color_hue
color_saturation
color_value
color_family
color_temperature
color_brightness_label
color_saturation_label
```

### Color family thresholds from device

```txt
gray: saturation < 0.15

red:    0–15 and 345–360
orange: 15–45
yellow: 45–70
green:  70–160
cyan:   160–200
blue:   200–260
purple: 260–290
pink:   290–345
```

### Temperature labels

```txt
warm: red, orange, yellow, pink
cool: green, cyan, blue, purple
neutral: gray / low saturation
```

### Brightness labels

```txt
dark: value < 0.25
dim: value < 0.50
balanced: value < 0.75
bright: value >= 0.75
```

### Saturation labels

```txt
muted: saturation < 0.25
soft: saturation < 0.65
vivid: saturation >= 0.65
```

### Color language guardrails

Allowed:

```txt
This color is cool and bright.
I saved this as a vivid purple.
Only you decide what it means.
Your recent colors have been mostly muted.
```

Not allowed:

```txt
Blue means sadness.
Red means anger.
Dark means depression.
This color proves you are...
```

---

## 13. Save / Reflection Flow

### Save behavior

When the user saves an entry:

1. Persist entry.
2. Generate local reflection copy.
3. Show Reflection screen.
4. Offer next actions.

### Reflection actions

```txt
Review
Regulate
Add Photo
Home
```

### Reflection examples

```txt
I saved this with you.
```

```txt
Your chest showed up strongly today.
```

```txt
This color is cool and bright.
Only you decide what it means.
```

```txt
No need to decide what it means yet.
```

### Priority order used on device

1. High intensity
2. Repeated body area / recent pattern
3. Repeated tone
4. Current body/tone
5. Color observation
6. Fallback

Website can expand this, but should keep it gentle and deterministic at first.

No AI API is required for MVP.

---

## 14. Review / Memory Timeline

### Device version

Review supports:

```txt
Today
Yesterday
This Week
All Entries
Patterns
Body Map
Back
```

### Website version should support

- Today
- Yesterday
- This Week
- This Month
- All Entries
- Entry Detail
- Delete Entry
- Filter by body area
- Filter by tone
- Filter by color family
- Search later

### Review entry card fields

Show:

- date/time
- body area
- sensation
- intensity
- emotional tone
- color swatch and traits
- optional note
- regulation type if regulation entry
- photo attached status if applicable

### Entry detail fields

Show full:

- body area
- sensation
- intensity
- emotional tone
- secondary tags
- color hex
- color family / temperature / brightness / saturation
- note
- reflection
- photo metadata
- privacy status
- delete action

---

## 15. Pattern Recognition

### Device version

Pattern Recognition scans recent entries and shows gentle observations.

Patterns include:

- repeated body areas
- repeated tone
- high intensity repeat
- color temperature/family trends
- muted/bright/dark trends
- regulation use

### Website version should include

Pattern cards like:

```txt
Chest appeared 3 times this week.
```

```txt
Your recent colors have been mostly muted.
```

```txt
Overwhelmed appeared twice in recent entries.
```

```txt
Regulation was used 2 times today.
```

### Pattern guardrail

Every pattern screen should include a companion note:

```txt
This is only an observation.
```

Do not diagnose.

Do not predict.

Do not tell the user what patterns mean.

---

## 16. Body Map

### Device version

The device Body Map is text/bar based:

```txt
CHEST       #######
SHOULDERS   #####
JAW         ###
```

It tracks:

- count
- max intensity
- average intensity
- score = count + high-intensity count

### Website version

The website can start with bars and later add a body silhouette.

MVP:

- ranked body area bars
- filters: Today / Week / Month / All
- hover/detail for count, max intensity, average intensity
- non-diagnostic copy

Future:

- optional silhouette heat map
- time comparison
- device sync overlays

### Body Map language

Allowed:

```txt
Chest appeared 4 times.
```

```txt
Strongest signal: 9.
```

```txt
No need to decide what it means.
```

Avoid:

```txt
This symptom indicates...
```

---

## 17. Regulation Library

The website should include the full regulation library built for CIRCE.

### Tool list

```txt
Breathing
Body Anchor
5-4-3-2-1 Grounding
Sensory Reset
Bilateral Tap Visual Pacer
```

### Regulation entries

If user completes/saves a regulation session, store:

```txt
entry_mode = regulation
regulation_type
duration_seconds
session_completed
steps_completed
rounds_completed
pace_ms
private_locked = true
training_ok = false
```

### 17.1 Breathing

Device default:

```txt
Inhale 4
Hold 2
Exhale 6
3 rounds default
```

Website:

- animated visual pacer
- pause/resume
- complete session
- save session

### 17.2 Body Anchor

Steps:

```txt
find contact with the ground
notice your hands
soften your jaw if you can
name one safe object nearby
```

### 17.3 5-4-3-2-1

Steps:

```txt
notice 5 things you can see
notice 4 things you can feel
notice 3 things you can hear
notice 2 things you can smell
notice 1 taste, or imagine one
```

### 17.4 Sensory Reset

Low-stimulation tool.

Prompts:

```txt
less input now
choose one anchor
soften the screen if needed
notice one safe object
no words needed
```

Design:

- dim mode
- minimal animation
- no bright flashes
- no audio by default

### 17.5 Bilateral Tap Visual Pacer

Features:

- left/right pulse
- adjustable pace
- pause/resume
- save session
- no therapy claims

Language:

```txt
Follow the pulse if useful.
```

Avoid:

```txt
EMDR
trauma processing
treatment
```

---

## 18. Daily Companion

### Device version

Daily Companion loads a local daily summary and updates Home.

### Website version

Home dashboard should show:

- time-of-day greeting
- entries today
- regulation today
- repeated body area if enough data
- no-entry state

### Time windows used

```txt
morning: 05:00–11:59
afternoon: 12:00–16:59
evening: 17:00–21:59
night: 22:00–04:59
```

### Copy examples

```txt
Good morning.
Start with the body when ready.
```

```txt
No entry yet today.
Quiet records are allowed.
```

```txt
3 entries today.
Your body has been heard.
```

```txt
Time is unset.
Memory still works locally.
```

Website can use browser timezone and user profile timezone settings.

---

## 19. Voice Cues

### Device version

The device supports optional output-only voice cues / soft tones.

### Website version

Do not implement voice in MVP unless explicitly requested.

If implemented later:

- output-only sounds
- user-enabled
- off by default
- no microphone
- no recording
- no STT
- no cloud TTS

For the website, a simple “sound cues” setting can be scaffolded but default OFF.

---

## 20. Camera / Photo Memory

### Device version

Camera Memory is scaffolded, but real capture is blocked on SSCMA/Himax.

### Website version

Photo Memory can be easier on web, but should still be optional.

MVP options:

- scaffold only
- or allow user-uploaded image attached to an entry
- no automatic capture
- no face/emotion analysis
- local/private storage rules
- explicit delete support

### Photo fields

```txt
photo_attached
photo_id
photo_path or object key
photo_created_at
photo_consent
photo_training_ok = false
```

If Hades Watch uses server storage, treat photos carefully:

- private by default
- not public profile media
- not searchable
- not used for training
- clear delete behavior

---

## 21. Privacy Model

The website version must preserve CIRCE’s privacy posture.

### Required privacy rules

- Entries are private to the authenticated user by default.
- No public sharing by default.
- No automatic posting to profile.
- No diagnosis.
- No therapy claims.
- No training consent implied.
- Delete must work.
- Export should be explicit user action if added.
- Photos, if added, are private by default.
- Device sync, if added later, must be opt-in.

### Suggested privacy copy

```txt
CIRCE entries are private by default.
```

```txt
CIRCE does not diagnose or provide medical care.
```

```txt
Only you decide what your colors and patterns mean.
```

```txt
You can delete entries at any time.
```

---

## 22. Interaction Design Choices To Preserve On Web

### From device

- Single clear primary action.
- Centered readable status banners.
- No critical status hidden at bottom.
- Feature paths must be obvious.
- Patterns and Body Map should not be buried.
- Regulation should be reachable from Home and Reflection.
- Save before optional add-ons.
- Fallbacks must not break saved entries.
- All data states must have gentle empty states.

### Web adaptation

The web can use cards, tabs, and sidebars, but should still avoid visual overwhelm.

Recommended web layout:

- Hades Watch HUD shell
- thick panel borders
- dark backgrounds
- magenta highlights
- terminal green statuses
- large readable text
- clear form steps
- responsive mobile layout
- no header/footer overlap

---

## 23. Status / Loading UX

The device had a magenta centered status banner. The website should use similar status styling.

### Use for

- Saving
- Entry Saved
- Loading Review
- Loading Patterns
- Loading Body Map
- Deleting
- Exporting
- Importing
- Syncing later

### Style

- centered or prominent near top-center on web
- magenta background
- black text
- high contrast
- no bottom-only toast that can be missed
- auto-dismiss on completion
- no stuck loading banners

---

## 24. Hades Watch Visual Direction

The CIRCE web tool should feel like it belongs in Hades Watch.

### Visual keywords

- dark mythic cyberpunk
- terminal HUD
- black glass
- magenta
- terminal green
- underworld telemetry
- private oracle
- emotional observatory
- ritual console
- not corporate wellness
- not pastel therapy app
- not generic smartwatch UI

### UI blocking

Recent design direction moved away from tiny tick marks. Use:

- thicker HUD lines
- bold cyberpunk blocking
- readable panels
- strong under-text shapes
- large selector areas
- clear visual hierarchy
- minimal micro-detail

### Avoid

- blue/cyan flares
- orange/brown clutter
- tiny tick detail overload
- unreadable thin lines
- floating text over busy backgrounds
- clinical charts
- diagnosis dashboard aesthetics

---

## 25. Suggested Component Inventory For Web

### Layout

- `CirceShell`
- `CirceHudPanel`
- `CirceStatusBanner`
- `CircePageHeader`
- `CirceActionBar`
- `CirceEmptyState`
- `CircePrivacyNotice`

### Navigation

- `CirceHomeDashboard`
- `CirceQuickActionGrid`
- `CirceStepNav`
- `CirceBreadcrumb`
- `CirceMobileBottomNav`

### Check-In

- `BodyAreaSelector`
- `BodySensationSelector`
- `IntensitySlider`
- `EmotionToneSelector`
- `EmotionTaxonomySelector`
- `MoodColorFieldPicker`
- `ColorPresetPicker`
- `ColorTraitPreview`
- `CheckInReadySummary`

### Review

- `MemoryTimeline`
- `MemoryEntryCard`
- `MemoryEntryDetail`
- `DeleteEntryDialog`
- `DateRangeTabs`

### Patterns

- `PatternObservationCard`
- `PatternEmptyState`
- `PatternSummaryPanel`

### Body Map

- `BodyMapBars`
- `BodyAreaHeatRow`
- `BodyMapFilters`
- `BodyMapDetailPanel`

### Regulation

- `RegulationToolCard`
- `BreathingPacer`
- `BodyAnchorSteps`
- `Grounding54321Steps`
- `SensoryResetMode`
- `BilateralTapPacer`
- `SaveRegulationSessionButton`

### Settings

- `CircePrivacySettings`
- `CirceExportSettings`
- `DeviceSyncPlaceholder`
- `SoundCueToggle`
- `DeleteAllCirceDataDialog`

---

## 26. Suggested Data Model

If Hades Watch uses Prisma/Postgres, the following model direction should be adapted into the project’s schema conventions.

### CirceEntry

```prisma
model CirceEntry {
  id                     String   @id @default(cuid())
  userId                 String
  createdAt              DateTime @default(now())
  updatedAt              DateTime @updatedAt
  localDate              String?
  entryMode              String   // body_checkin, regulation, quick_note
  source                 String   @default("WEB") // WEB, DEVICE, ANDROID
  sourceDeviceId         String?
  externalEntryId        String?

  bodyArea               String?
  bodySensation          String?
  intensity              Int?

  emotionalTone          String?
  secondaryEmotionTags   Json?

  colorHex               String?
  colorHue               Float?
  colorSaturation        Float?
  colorValue             Float?
  colorFamily            String?
  colorTemperature       String?
  colorBrightnessLabel   String?
  colorSaturationLabel   String?

  note                   String?
  reflection             String?

  regulationType         String?
  regulationDurationSec  Int?
  regulationCompleted    Boolean?
  regulationSteps        Int?
  regulationRounds       Int?
  regulationPaceMs       Int?

  photoAttached          Boolean  @default(false)
  photoId                String?
  photoPath              String?
  photoConsent           Boolean  @default(false)
  photoTrainingOk        Boolean  @default(false)

  privateLocked          Boolean  @default(true)
  trainingOk             Boolean  @default(false)
  deletedAt              DateTime?

  @@index([userId, createdAt])
  @@index([userId, localDate])
  @@index([userId, entryMode])
}
```

### CirceEmotionTaxonomy

```prisma
model CirceEmotionTaxonomy {
  id              String @id @default(cuid())
  l1              String
  l1Description   String?
  l2              String
  l2Description   String?
  l3              String
  l3Description   String?
  colorPlaceholder String?
  sortOrder       Int    @default(0)
  active          Boolean @default(true)

  @@index([l1])
  @@index([l2])
  @@index([l3])
}
```

### CirceColorPreset

```prisma
model CirceColorPreset {
  id          String  @id @default(cuid())
  label       String
  hex         String
  sortOrder   Int     @default(0)
  active      Boolean @default(true)
}
```

### CirceRegulationTool

```prisma
model CirceRegulationTool {
  id          String  @id @default(cuid())
  slug        String  @unique
  title       String
  description String?
  steps       Json?
  active      Boolean @default(true)
  sortOrder   Int     @default(0)
}
```

### CirceUserSettings

```prisma
model CirceUserSettings {
  id                  String  @id @default(cuid())
  userId              String  @unique
  soundCuesEnabled    Boolean @default(false)
  reducedMotion       Boolean @default(false)
  lowStimulationMode  Boolean @default(false)
  defaultPrivacy      String  @default("PRIVATE")
  deviceSyncEnabled   Boolean @default(false)
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}
```

---

## 27. Required Seed Data

The website agent should seed or prepare seed files for:

1. Body areas
2. Body sensations
3. Emotional tone list
4. Optional L1/L2/L3 emotion taxonomy
5. Color presets
6. Color trait thresholds
7. Regulation tools
8. Reflection copy snippets
9. Daily Companion copy snippets
10. Privacy disclaimers
11. Pattern observation templates

### Suggested seed files

```txt
prisma/seed/circe/bodyAreas.ts
prisma/seed/circe/bodySensations.ts
prisma/seed/circe/emotionTones.ts
prisma/seed/circe/emotionTaxonomy.ts
prisma/seed/circe/colorPresets.ts
prisma/seed/circe/regulationTools.ts
prisma/seed/circe/reflectionCopy.ts
prisma/seed/circe/dailyCopy.ts
prisma/seed/circe/privacyCopy.ts
```

Adjust to current Hades Watch seed conventions.

---

## 28. API / Server Actions

Suggested actions:

```txt
createCirceEntry
updateCirceEntry
deleteCirceEntry
getCirceEntry
listCirceEntries
getCirceToday
getCirceWeek
getCircePatterns
getCirceBodyMap
createRegulationSession
getCirceDailySummary
getCirceSettings
updateCirceSettings
exportCirceEntries
```

### Security requirement

Every action must scope by authenticated user.

Never allow user A to access user B’s entries.

---

## 29. Pattern Computation Logic

Pattern logic can be computed server-side or in a service layer.

### Inputs

- entries in date range
- body area
- tone
- intensity
- color traits
- regulation sessions

### Outputs

Pattern observations:

```ts
type CircePatternObservation = {
  type: "body_area" | "tone" | "intensity" | "color" | "regulation"
  title: string
  body: string
  count?: number
  severity?: "low" | "medium" | "high"
  disclaimer: "This is only an observation."
}
```

### Pattern thresholds from device

- repeated body area: 2+ recent entries
- repeated tone: 2+ recent entries
- color trait pattern: 3+ recent entries
- high intensity: intensity >= 8
- regulation use: 1+ or 2+ depending on copy

---

## 30. Body Map Scoring Logic

Device scoring:

```txt
score = count + high_intensity_count
```

Where:

```txt
high intensity = intensity >= 8
```

Web can calculate:

```ts
score = count + highIntensityCount
avgIntensity = totalIntensity / count
maxIntensity = max(intensity)
```

Sort:

1. score descending
2. count descending
3. max intensity descending

Display up to 5 by default, more on expanded view.

---

## 31. Device / Android Sync Future-Proofing

The website should prepare fields but not require sync.

### Future sync concepts

- `source`: WEB / DEVICE / ANDROID
- `sourceDeviceId`
- `externalEntryId`
- `syncedAt`
- conflict resolution later
- import `.JSN` from device later
- export JSON later
- BLE/LAN later through Android or desktop bridge

### Device sync placeholder copy

```txt
Device sync will connect here later.
The web tool works standalone.
```

---

## 32. Website UX Acceptance Criteria

The website integration should not be considered complete until:

### Home

- CIRCE home route loads.
- Daily Companion copy appears.
- Start Check-In button is obvious.
- Regulate / Review / Patterns / Body Map are reachable.

### Check-In

- User can complete all steps.
- Draft does not vanish between steps.
- Color picker works.
- Entry saves.
- Reflection appears.

### Review

- Saved entry appears in Today.
- Entry detail opens.
- Delete works.

### Patterns

- Pattern screen opens.
- Empty state is gentle if not enough data.
- Pattern observations appear when enough data exists.

### Body Map

- Body Map opens.
- Body areas aggregate correctly.
- Empty state is gentle.

### Regulation

- At least Breathing works.
- Other tools are scaffolded or implemented.
- Regulation session can be saved if built.

### Privacy

- Entries are user-private.
- No public leak.
- Delete works.
- No diagnosis claims.

### UI

- Hades Watch style is clear.
- Header/footer do not overlap.
- Mobile layout works.
- Status banner/toast does not get stuck.
- Critical controls are accessible.

---

## 33. Suggested Hades Watch Web Milestones

### Milestone 1 — CIRCE Web Foundation

- routes
- shell
- theme
- database models
- seed data
- home screen
- check-in flow
- save entry
- review today
- entry detail/delete

### Milestone 2 — Color + Taxonomy Deepening

- robust color field picker
- color trait derivation
- presets
- hex input
- L1/L2/L3 emotion taxonomy selector
- secondary tags

### Milestone 3 — Regulation Library

- breathing
- body anchor
- 5-4-3-2-1
- sensory reset
- bilateral tap
- save regulation sessions

### Milestone 4 — Patterns + Body Map

- pattern observations
- body map bars
- date filters
- daily summary integration

### Milestone 5 — Privacy / Export / Device Placeholder

- settings
- export
- delete all data
- device sync placeholder
- import/export planning

### Milestone 6 — Visual Polish

- Hades Watch HUD backgrounds
- responsive mobile polish
- reduced motion
- low-stimulation mode
- accessibility pass

---

## 34. Recommended Cursor Handoff Framing For Website Agent

When the web design agent writes the actual Cursor handoff prompt, it should specify:

- current Hades Watch repo path
- current site framework
- exact route conventions
- auth/session helper
- database/Prisma conventions
- existing design system conventions
- Tailwind version and styling rules
- current user/private page conventions
- whether CIRCE goes under `/circe`, `/tools/circe`, or `/community/circe`
- whether seed files are currently TypeScript, SQL, Prisma, or JSON
- how to run dev server
- how to run migrations
- how to test locally
- how to commit/push

---

## 35. Non-Negotiable Guardrails For Website Agent

1. CIRCE entries must be private by default.
2. CIRCE must not diagnose.
3. CIRCE must not imply colors have universal meaning.
4. CIRCE must not shame missed check-ins.
5. CIRCE must not require a device.
6. CIRCE must not require cloud AI.
7. CIRCE must not post to public profile automatically.
8. CIRCE must preserve user delete control.
9. CIRCE must work on mobile without header/footer overlap.
10. CIRCE must keep regulation tools accessible from Home and Reflection.
11. CIRCE must keep Patterns and Body Map visible, not buried.
12. CIRCE must seed body areas, sensations, tones, colors, and regulation tools.
13. CIRCE must be built as a private Hades Watch tool first, public/community integration later only if explicitly designed.

---

## 36. Quick Feature Parity Checklist

Use this checklist to compare the website implementation against the device/Android plan.

```txt
[ ] CIRCE home / daily companion
[ ] body-first check-in
[ ] body area selector
[ ] body sensation selector
[ ] intensity 0–10
[ ] expanded emotional tone selector
[ ] L1/L2/L3 taxonomy ready
[ ] mood color field picker
[ ] color presets
[ ] manual HEX input
[ ] color trait derivation
[ ] save entry
[ ] reflection after save
[ ] review today
[ ] review week
[ ] all entries
[ ] entry detail
[ ] delete entry
[ ] pattern observations
[ ] body map
[ ] breathing regulation
[ ] body anchor regulation
[ ] 5-4-3-2-1 grounding
[ ] sensory reset
[ ] bilateral tap
[ ] regulation session save
[ ] optional photo memory scaffold
[ ] settings/privacy
[ ] export placeholder
[ ] device sync placeholder
[ ] private by default
[ ] no diagnosis language
[ ] mobile safe layout
[ ] Hades Watch HUD styling
```

---

## 37. Final Summary For The Website Agent

CIRCE is already designed as a complete standalone mood/body/regulation system. The website should not reinvent the product from scratch. It should translate the established CIRCE experience into Hades Watch web patterns.

The key experience is:

```txt
Home
→ Body Check-In
→ Body sensation + intensity + tone + color
→ Save
→ Reflection
→ Review / Regulate / Patterns / Body Map
```

The key emotional posture is:

```txt
private
gentle
non-diagnostic
body-first
color-aware but not color-deterministic
pattern-aware but not predictive
regulation-supportive
Hades Watch cyberpunk HUD
```

The key seed data needed is:

```txt
body areas
body sensations
expanded emotional tones
L1/L2/L3 emotion taxonomy
color presets
color trait thresholds
regulation tool steps
reflection copy
daily companion copy
privacy disclaimers
pattern templates
```

The key implementation warning is:

```txt
Do not make CIRCE a public mood board, medical dashboard, streak tracker, or AI diagnosis tool.
```

CIRCE should feel like a private underworld terminal that helps the user notice what is happening inside their body and return to support when needed.
