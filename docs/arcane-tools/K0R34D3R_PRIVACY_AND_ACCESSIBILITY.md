# K0R34D3R — Privacy and Accessibility

## Privacy

- No pasted/uploaded text sent to external AI or analytics services
- Unsaved paste text stays in browser memory only (not localStorage by default)
- Saved shelf items are private per user (`userId` scoped)
- Uploaded PDFs/EPUBs stored on server filesystem under private upload dir
- Article fetch uses server-side GET only for submitted public URL (no credentials, no crawl)

## Shelf limit

- Max 5 active saved signals per user
- Server-side enforcement on create

## Accessibility

- Keyboard: Space play/pause, arrows step, Escape pause (when not typing in inputs)
- Visible focus on reader region and controls
- `aria-live="polite"` on reader (not per-token spam)
- Progress bar + numeric fragment counter
- Low-stimulation and high-contrast toggles
- `prefers-reduced-motion` respected in CSS
- No autoplay on load
- No shame/pressure copy; WPM default 220

## Not medical

K0R34D3R is a reading/focus tool, not therapy, diagnosis, or cognitive training.
