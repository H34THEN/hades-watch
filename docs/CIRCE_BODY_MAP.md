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

Future: silhouette heat map (deferred).
