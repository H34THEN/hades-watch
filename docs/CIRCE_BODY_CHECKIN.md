# CIRCE Body Check-In

Phase 3 deepens the body-first check-in flow while keeping the same step order:

Body Area → Body Sensation → Intensity → Emotional Tone → Mood Color → Optional Note → Entry Ready → Save

## Grouped selectors

Body areas and sensations use grouped chip/card selectors (`GroupedBodyAreaSelector`, `GroupedBodySensationSelector`) backed by `src/lib/circe/body-groups.ts`.

**Common Signal Zones:** Head, Jaw, Throat, Chest, Shoulders, Hands, Stomach, Hips, Legs, Whole Body, Breath, Skin

**Expanded Signal Zones:** Eyes, Forehead, Temples, Neck, Upper Back, Lower Back, Ribs, Heart Area, Solar Plexus, Pelvis, Arms, Feet, Knees, Calves, Ankles, Somewhere Else, Not Sure, Skip

Sensation groups: Pressure/Tension, Temperature, Energy/Movement, Weight/Space, Pain-like/Sharpness, Connection — each with Not Sure and Skip.

Copy preserved:

- “Start with the body.”
- “A rough answer is enough.”
- “What kind of signal is it? No need to decide what it means yet.”

## Optional secondary body signals

Schema fields on `CirceEntry`:

- `secondaryBodyAreas` (JSON array, max 3)
- `secondaryBodySensations` (JSON array, max 3)

Primary body area remains the main signal; secondary zones are optional via long-press / right-click on chips during check-in. Skip is allowed for primary fields.

Analytics prioritize primary `bodyArea`; secondary areas may be included in future passes with lighter weight.

## Body Signal Summary

The **Entry Ready** step shows `CirceBodySignalSummary` — a HUD panel with body area, sensations, intensity bar, L1/L2/L3 tone, secondary tags, color swatch + trait label, note preview, and privacy status.

Copy: “This is what CIRCE will save. You can go back and change anything.”

## Draft storage

Check-in drafts use `localStorage` key `circe-checkin-draft-v3` (includes secondary body fields).

## Mobile & low-stimulation

- Large touch targets on chips (see `circe.module.css` mobile rules)
- Sticky step nav with full-width buttons on small screens
- Low-stimulation mode: no glow on panels; readable contrast maintained

## Privacy

Body check-in data is private to the authenticated user. No public Field Logs, no Profile World auto-post, no diagnosis language.

See also: [CIRCE_DATA_MODEL.md](./CIRCE_DATA_MODEL.md), [CIRCE_WEB_INTEGRATION.md](./CIRCE_WEB_INTEGRATION.md)
