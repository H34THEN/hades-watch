# Profile World Modules

Relic Zone modules are visibility toggles plus optional **module content** stored in the Active Relic / draft config.

## Module inventory

| Module key | UI name | Content stored in `moduleData` |
|------------|---------|----------------------------------|
| `bio` | Encrypted Biography | `encryptedBiography` |
| `ciphers` | Cipher Standing | `cipherStanding` |
| `links` | Net Neighbor Links | `netNeighborLinks` |
| `missions` | Mission Records | `missionRecords` |
| `spotify` | Signal Soundtrack | `signalSoundtrack` |

Other modules (`character_card`, `badges`, `faction`, etc.) use dossier / customization data only. See [MISSION_RECORDS_MODULE.md](./MISSION_RECORDS_MODULE.md) for layout under Mirror Chamber.

## Right aside stack (Mirror column)

When enabled, modules render in this order:

1. **Mirror Chamber** (`character_card` / Avatar HUD)
2. **Mission Records** (`missions`) — if visible
3. **Signal Soundtrack** (`spotify`) — if visible

Signal Soundtrack is not rendered in the main column; it shares the HUD frame style with Mission Records.

## Config shape

Published and draft builds store module visibility in `modules[]` and content in `moduleData`:

```json
{
  "layout": "standard_dossier",
  "theme": { "...": "..." },
  "modules": [
    { "type": "bio", "region": "main", "title": "Encrypted Biography", "visible": true, "sortOrder": 1 }
  ],
  "moduleData": {
    "encryptedBiography": {
      "title": "ENCRYPTED BIOGRAPHY",
      "publicBio": "",
      "encryptedLine": "BIOGRAPHY STATUS: PARTIALLY REDACTED // AWAITING USER INPUT",
      "clearanceLabel": "public",
      "updatedAt": "2026-06-29T12:00:00.000Z"
    },
    "cipherStanding": {
      "displayMode": "full",
      "motto": ""
    },
    "netNeighborLinks": {
      "displayMode": "button-wall",
      "entries": [{ "id": "nn-1", "source": "approved", "neighborId": "..." }]
    },
    "missionRecords": {
      "title": "MISSION RECORDS",
      "intro": "Field objectives, completed protocols...",
      "displayMode": "full",
      "showFactionMarks": true,
      "showRewards": true,
      "showDates": true
    }
  }
}
```

In PostgreSQL, `RelicBuild.moduleConfig` and `UserProfileCustomization.relicModuleConfig` use a **wrapper** for backward compatibility:

```json
{
  "modules": [ "...visibility array..." ],
  "moduleData": { "...content..." }
}
```

Legacy rows that store only a `modules` array are still parsed; content defaults apply.

## Fallback / starter templates

Enabled modules **never render blank**. If no custom content exists, a starter template is shown:

- **Encrypted Biography** — redacted dossier frame + starter public copy
- **Cipher Standing** — honest zero-state with relay status, rank, solved count (from dossier)
- **Net Neighbor Links** — empty shelf copy + CTA to `/net-neighbors`
- **Mission Records** — preview template rows under Mirror Chamber when no completions exist
- **Signal Soundtrack** — preview template broadcast rows when no playlist is configured; Spotify embed is user-controlled (no autoplay)

Editor-only hint (`MODULE AWAITING SIGNAL`) appears in preview/edit, not on public pages.

## Text input / keyboard safety

Biography and motto fields use `sanitizePlainTextInput` during live editing (no `.trim()` on keystrokes — trim only on save/publish via `sanitizePlainText`).

Global nav keyboard handlers use `isEditableTarget()` (`src/lib/keyboard/is-editable-target.ts`) so Escape/Space handlers skip focused inputs, textareas, and selects.

## Edit flow

1. Open `/profile/relic-zone`
2. Toggle module visibility — preview updates immediately
3. Click **Edit** on Encrypted Biography, Cipher Standing, Net Neighbor Links, Mission Records, or Signal Soundtrack
4. **Save Draft** or **Publish Profile**

Disabled modules hide from preview; saved content is retained.

## Public render

`/profile/world` and `/profile/world/[callsign]` respect published `modules` + `moduleData`.

- Private biography (`clearanceLabel: private`) shows restricted copy publicly, full text in owner preview
- Cipher solve counts and badges come from dossier — not editable in Relic Zone
- Net Neighbor entries must reference **approved** neighbors only

## Safety

- Biography / motto: plain text only (`sanitizePlainText`), max lengths enforced
- No raw HTML, scripts, iframes, or tracking pixels in module text fields
- External links: `https://` / `http://` only; `rel="noopener noreferrer nofollow ugc"`
- Manual Net Neighbor URLs: **deferred** — approved picker only for MVP

## Code locations

| Area | Path |
|------|------|
| Types / sanitize | `src/lib/profile/profile-module-data.ts` |
| Starter copy | `src/lib/profile/profile-module-templates.ts` |
| Cipher rank | `src/lib/profile/cipher-standing.ts` |
| Render panels | `src/components/profile/modules/*` |
| Editors | `src/components/profile/relic-editors/*` |
| Persistence | `src/lib/queries/relic-zone.ts`, `src/lib/profile/relic-config.ts` |

## Deferred

- Manual Net Neighbor link submission + moderator review in Relic Zone
- Guild-only biography clearance
- Module drag-and-drop reorder
