# SIGILVEIN Clean View

Screenshot-ready reading plate for sharing rune casts without navigation clutter.

## Purpose

Operatives can choose EVA or K0R3_V31NS rune themes and capture clean reading images using browser/OS screenshot tools or print-to-PDF.

## Access

- **Clean View** button on reading result screens (after cast completes)
- Available on unsaved session results and saved reading detail (`Readable Result` mode)

## Layout

The clean plate (`#sigilvein-clean-plate`) includes:

- SIGILVEIN · Signal Plate header
- Spread title
- Optional question/intention
- Rune theme label + timestamp
- Rune cards grid (image, name, orientation, position, concise meaning)
- Optional summary and journal note
- Footer: `Reflective Tool · Not Prophecy` + motto

## Controls (hidden in print)

- Exit Clean View
- Print View (`window.print()`)
- Copy Reading Link (saved readings only)

## Theme behavior

| Context | Theme used |
|---------|------------|
| Unsaved cast | Live theme from `SigilveinThemeProvider` / `runeImageTheme` |
| Saved reading with `themeSlug` | Saved theme (resolved via unlock rules) |
| Legacy reading without `themeSlug` | Current user preference; small fallback note |

Rune images use `SigilveinRuneIcon` with explicit `themeSlug` — not hardcoded EVA.

## Export limitations

- No PNG download dependency added (no html2canvas/html-to-image in project)
- Use device screenshot or Print View
- Markdown export remains in normal reading view

## Components

- `SigilveinCleanReadingView.tsx`
- `SigilveinCleanViewToggle` (exported from same file)
- Integrated in `SigilveinReadingResult.tsx`

## Print CSS

`@media print` in `sigilvein.module.css` hides `.sigilvein-no-print` controls and styles the clean plate for export.

## Safety

Clean View footer retains reflective-tool framing. Full anti-hate and non-replacement copy remains in normal view / safety disclosure.

## Future work

- Optional PNG export if a lightweight client utility is adopted
- Clean public-safe share cards (if ever desired)
- Additional rune theme packs
