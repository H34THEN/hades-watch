# CIRCE Chronological Display Modes

Shared display modes via `CirceDisplayModeSwitcher` and `CirceUserSettings.defaultReviewMode` / `defaultChronicleMode`.

## Modes

| Mode | Use |
|------|-----|
| cards | Default panel cards |
| timeline | Left-rail timeline |
| compact | Dense cards |
| strands | Color bead strip |
| calendar_dots | Calendar view (link to `/calendar`) |
| mood_blanket | Grid view (link to `/blanket`) |
| signal_cards | Hades Watch signal card layout |
| journal | Journal-style grouped entries |

Used in Review, Journal, and partially in Strands.

## Persistence

Stored on `CirceUserSettings`: `defaultReviewMode`, `defaultChronicleMode`.

Low-stimulation mode forces simpler strand/list fallbacks and disables glow.

See also: [CIRCE_HUD_CUSTOMIZATION.md](./CIRCE_HUD_CUSTOMIZATION.md)
