# SIGILVEIN Data Model

## Prisma: `SigilveinReading`

Private, user-scoped saved casts.

| Field | Type | Notes |
|-------|------|-------|
| `id` | String | cuid |
| `userId` | String | owner |
| `spreadSlug` | String | e.g. `underworld-thread` |
| `spreadTitle` | String | display title |
| `castMode` | String | `random`, `manual`, `daily_seeded` |
| `shadowMode` | String | `off`, `gentle`, `standard`, `deep-shadow` |
| `displayMode` | String | `terminal`, `shrine`, `dossier`, `plain` |
| `question` | Text? | optional |
| `intention` | Text? | optional |
| `castRunes` | Json | array of cast runes with orientation frozen at draw |
| `summary` | Text? | template-generated |
| `journalNotes` | Text? | user notes |
| `tags` | Json? | user tags (string array) |
| `isPrivate` | Boolean | default true |
| `deletedAt` | DateTime? | soft delete |

## Cast rune JSON shape

```ts
{
  runeSlug: string;
  positionId: string;
  positionLabel: string;
  positionMeaning: string;
  order: number;
  orientation: "upright" | "shadow";
  drawnAt?: string;
}
```

## Settings

Stored in `localStorage` under `sigilvein-settings-v3` (migrates from v2/v1). No DB model.

## Pending session reading

Unsaved results use `sessionStorage` key `sigilvein-pending-reading-v1`.

Daily seeded casts also use `sigilvein-daily-v1:{userKey}:{date}:{spreadSlug}`.
