# K0R34D3R — Web Arcane Tool

Route: `/arcane-tools/k0r34d3r`

K0R34D3R is a myth-tech RSVP / focused reading engine for approved Hades Watch operatives.

## MVP scope

- Paste text (client-side until save)
- PDF upload and server-side text extraction (max 10 MB)
- EPUB upload and server-side text extraction (max 20 MB)
- Public article URL fetch with SSRF-safe extraction (fallback to manual paste)
- Private saved shelf (max 5 active items per user, enforced server-side)
- RSVP reader with WPM, chunk size, punctuation pauses, text size, low-stimulation, high-contrast

## Reference

The standalone Flutter/Android project [H34THEN/K0R34D3R](https://github.com/H34THEN/K0R34D3R) was used for RSVP behavior and terminology inspiration only. The website implementation is standalone.

## Related docs

- `K0R34D3R_IMPLEMENTATION.md`
- `K0R34D3R_PRIVACY_AND_ACCESSIBILITY.md`
- `K0R34D3R_FILE_AND_LINK_SUPPORT.md`

## Future (not in MVP)

- Load Hades Watch transmissions directly
- OCR for scanned PDFs
- EPUB chapter navigation
- Cloud sync / collections
- Share-to-reader from native app
