# CIRCE Export Schema

## Version 2

```json
{
  "schema": "hades-watch-circe-export",
  "version": 2,
  "exportedAt": "2026-07-04T12:00:00.000Z",
  "source": "WEB",
  "privacy": "private-user-export",
  "userId": "...",
  "settings": { },
  "entries": [ ]
}
```

## Entry fields (regulation + sync)

Regulation and support metadata on each entry:

- `regulationType`, `regulationDurationSec`, `regulationCompleted`, `regulationSteps`, `regulationRounds`, `regulationPaceMs`
- `sourceEntryId`, `helpfulnessRating`, `helpfulnessNote`, `beforeIntensity`, `afterIntensity`, `supportTags`
- `source`, `sourceDeviceId`, `externalEntryId`

## Export options

| Option | Default |
|--------|---------|
| Include deleted entries | `false` |
| Include private notes | `true` |
| Include settings | `true` |

Export is explicit and user-triggered at `/arcane-tools/circe/settings/export`.

## Code

- `src/lib/circe/export.ts` — `buildCirceExportPayload`
- `src/lib/circe/actions.ts` — `exportCirceEntries`
