# CIRCE Device & Android Sync Prep

Full sync is deferred. The web tool works standalone.

## Sources

| Source | Status |
|--------|--------|
| `WEB` | Live |
| `DEVICE` | Future `.JSN` import |
| `ANDROID` | Placeholder |

## Device page

`/arcane-tools/circe/device` explains:

- Standalone web behavior
- Opt-in import policy
- Export schema version (`hades-watch-circe-export` v2)
- Disabled upload placeholder for future `.JSN` import

## Import policy

- Import will be opt-in
- CIRCE will not sync private entries without user action
- No automatic upload in this release

## Code

- `src/lib/circe/device-sync.ts`
- `src/app/arcane-tools/circe/device/page.tsx`
