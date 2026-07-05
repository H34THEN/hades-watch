# CIRCE Web Integration

Source brief: [HADES_WATCH_CIRCE_WEB_INTEGRATION_BRIEF.md](./HADES_WATCH_CIRCE_WEB_INTEGRATION_BRIEF.md)

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools` | Hub |
| `/arcane-tools/circe` | CIRCE home |
| `/arcane-tools/circe/check-in` | Body-first check-in (multi-step) |
| `/arcane-tools/circe/reflection/[entryId]` | Post-save reflection |
| `/arcane-tools/circe/review` | Timeline with filters |
| `/arcane-tools/circe/review/[entryId]` | Entry detail + delete |
| `/arcane-tools/circe/patterns` | Gentle pattern observations |
| `/arcane-tools/circe/body-map` | Ranked body area bars |
| `/arcane-tools/circe/strands` | Chronological color strands |
| `/arcane-tools/circe/color-strands` | Alias → strands |
| `/arcane-tools/circe/analytics` | Private HUD analytics console |
| `/arcane-tools/circe/regulate` | Regulation library |
| `/arcane-tools/circe/regulate/*` | Individual tools |
| `/arcane-tools/circe/settings` | Preferences, export, delete all |
| `/arcane-tools/circe/device` | Device sync placeholder |

Check-in step sub-routes redirect to the main check-in flow.

## Server layer

- `src/lib/circe/queries.ts` — user-scoped reads
- `src/lib/circe/actions.ts` — create entry, regulation session, delete, export, settings

## Components

`src/components/circe/*` — shell, selectors, color picker, breathing pacer, review, patterns, body map.

## Seed

```bash
npm run db:seed:circe
```

## Phase 2 (emotion + color deepening)

- L1/L2/L3 taxonomy selector + secondary tags — [CIRCE_EMOTION_TAXONOMY.md](./CIRCE_EMOTION_TAXONOMY.md)
- Hue/saturation/brightness color field + recent colors — [CIRCE_COLOR_SYSTEM.md](./CIRCE_COLOR_SYSTEM.md)
- Review filters (date, body, L1, color family, intensity, mode)
- Patterns range/category filters with review links
- Body map expand + filtered review links
- Low-stimulation mode — [CIRCE_LOW_STIMULATION_MODE.md](./CIRCE_LOW_STIMULATION_MODE.md)

## Phase 3 (body depth + strands + HUD analytics)

- Grouped body area/sensation check-in + optional secondary signals — [CIRCE_BODY_CHECKIN.md](./CIRCE_BODY_CHECKIN.md)
- Body Signal Summary on check-in ready step
- Color strands (Today/Week/Month/All) — [CIRCE_COLOR_STRANDS.md](./CIRCE_COLOR_STRANDS.md)
- Analytics dashboard + daily companion — [CIRCE_ANALYTICS_DASHBOARD.md](./CIRCE_ANALYTICS_DASHBOARD.md)
- Review timeline modes, intensity bars, color strand strip
- Patterns/body-map mini-graphs and strand links
- Schema: `secondaryBodyAreas`, `secondaryBodySensations` (JSON)

## Deferred

- Photo memory (private scaffold only)
- Device/Android sync (placeholder)
- AI reflection
- Profile World / Field Log auto-publish (never by default)

See also: [CIRCE_PRIVACY.md](./CIRCE_PRIVACY.md), [CIRCE_DATA_MODEL.md](./CIRCE_DATA_MODEL.md)
