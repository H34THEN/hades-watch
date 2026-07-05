# CIRCE Color Strands

Chronological mood-color telemetry — a private “mood blanket” thread. Only you decide what colors mean.

## Routes

| Route | Purpose |
|-------|---------|
| `/arcane-tools/circe/strands` | Primary color strands page |
| `/arcane-tools/circe/color-strands` | Alias redirect to `/strands` |

Linked from CIRCE Home, Review, Patterns, Body Map, Entry detail, and Reflection after save.

## Range views

Tabs: **Today**, **Yesterday**, **Week**, **Month**, **All**

| View | Layout |
|------|--------|
| Today / Yesterday | Horizontal chronological bead strand |
| Week | Seven day rows; empty days show “Quiet day.” (no shame) |
| Month / All | Day-grouped strands (paginated cap on All) |

Each bead uses `colorHex`; border weight reflects intensity. Click opens entry detail. Hover/tap shows accessible label via `strandAccessibleLabel()`.

## Data helper

`src/lib/circe/color-strands.ts`

- `CirceColorStrandEntry` — slim entry shape for visuals
- `getCirceColorStrands(userId, range)` — in `queries.ts`
- `groupEntriesByDay()`, `summarizeStrand()`, `filterEntriesForStrandRange()`
- `strandAccessibleLabel()` — screen-reader label (time, color traits, intensity, body, tone)

Queries are user-scoped; soft-deleted entries excluded. Strand beads require `colorHex`; summary panel reports entries without color separately.

## Summary panels

On the strands page:

- Color families (mini bars)
- Temperature balance
- Brightness / saturation
- Observations (counts only — no color meaning claims)

Footer copy: “This is only an observation.”

## Components

- `CirceColorBead` — single clickable bead
- `CirceStrandTimeline` — row of beads
- `CirceStrandSummaryPanel` — analytics panels
- `StrandsPageClient` — range tabs + layouts

## Low-stimulation

When `lowStimulationMode` is on: bead glow and hover scale disabled; beads still show user colors.

## Privacy

Strands never appear on public profiles or shared routes. No cross-user access.

See also: [CIRCE_COLOR_SYSTEM.md](./CIRCE_COLOR_SYSTEM.md), [CIRCE_LOW_STIMULATION_MODE.md](./CIRCE_LOW_STIMULATION_MODE.md)
