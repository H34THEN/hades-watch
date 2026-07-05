# CIRCE Body Map

Implementation: `src/lib/circe/body-map.ts`

MVP: ranked horizontal bars per body area.

Metrics per area:

- count
- max intensity
- average intensity
- high intensity count (≥ 8)

**Score** = `count + highIntensityCount`

Sort: score ↓, count ↓, max intensity ↓.

Filters: Today / Week / Month / All via query param on `/arcane-tools/circe/body-map`.

## Phase 3 UI

- Top body signal card (count, avg, max)
- Larger HUD bars with intensity heat gradient (high/mid)
- Recent body signal timeline (strand beads, links to `/strands`)
- Link to color strands from filter row

Future: silhouette heat map (deferred).
