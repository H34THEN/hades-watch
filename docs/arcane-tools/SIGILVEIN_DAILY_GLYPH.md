# SIGILVEIN Daily Glyph

Daily Glyph is a **return-use design feature**, not prophecy.

## Route

- `/arcane-tools/sigilvein/daily`
- Alias: `/arcane-tools/sigilvein/today` → `/daily`

## Behavior

- Deterministic per **user + local date + spread slug**
- Seed pattern: `{userId}:{localDate}:sigilvein:{spreadSlug}`
- Default spread: `single-glyph`
- Alternate daily spread: `underworld-thread`
- Once generated for a user/date/spread, the cast remains stable for that day
- Does not encourage rerolling until the user likes the result
- **New Random Cast** is a separate explicit action on `/read`

## Logged-out users

- Browser guest seed via `localStorage` key `sigilvein-guest-id`
- Daily glyph is stable for the guest id + date but **cannot save to ledger** without login

## UI

Shows date, 256px rune image, rune name, SIGILVEIN title, Clear/Shadow Signal, Hades Watch signal, Vein Question, optional journal note, Save to Ledger, Start Full Reading.

## Copy

- *Daily Glyph is a design feature, not fate.*
- *The glyph is stable for today so you can return to the same question without chasing a different answer.*

## Dashboard preview

When logged in, `/arcane-tools` may show a SIGILVEIN card with today&apos;s glyph preview (48px chip) or CTA **Pull Daily Glyph**. Controlled by settings `showDailyGlyphOnDashboard`.

## Code

- `src/lib/arcane-tools/sigilvein/daily.ts` — `buildDailyGlyphReading`
- `src/components/arcane-tools/sigilvein/SigilveinDailyGlyphPanel.tsx`
- `src/components/arcane-tools/sigilvein/SigilveinDailyPreviewCard.tsx`
