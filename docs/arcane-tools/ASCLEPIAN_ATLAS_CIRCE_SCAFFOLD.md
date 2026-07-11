# Asclepian Atlas — CIRCE Scaffold

ASCLEPIAN ATLAS is **standalone** from CIRCE.

## Current behavior

- Default: `circeEchoEnabled: false`
- User enables in Atlas Settings
- Entry detail shows **Echo to CIRCE Draft** when enabled
- Creates opt-in redirect to `/arcane-tools/circe/journal/new?atlasEcho=…`
- Uses `buildCirceEchoDraft()` summary — body observations only

## Does NOT

- Auto-send Atlas data to CIRCE
- Auto-interpret markers as emotions
- Create medical conclusions

## Future

- Full CIRCE journal pre-fill from Atlas entry
- Optional link `circeLinkedEntryId` on entry record
