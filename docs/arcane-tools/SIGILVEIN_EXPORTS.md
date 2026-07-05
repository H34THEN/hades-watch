# SIGILVEIN Exports

Markdown export v2 for saved and live readings.

## Options

| Flag | Default (settings v3) |
|------|------------------------|
| Include journal notes | on |
| Include tags | on |
| Include cultural notes | off |
| Include image asset references | off |

## Output includes

Title, date, spread, cast mode, shadow setting, question/intention, motto, summary, each position with rune name, glyph, SIGILVEIN title, orientation, keywords, Hades Watch signal, Vein Question.

## Actions

- **Copy Markdown** — clipboard
- **Download Markdown** — `.md` file

Closing line: *SIGILVEIN is symbolic reflection, not a command or prediction.*

Does **not** include user ID or private server metadata.

## Code

- `src/lib/arcane-tools/sigilvein/export.ts` — `exportReadingMarkdown(reading, options)`
- `src/components/arcane-tools/sigilvein/SigilveinExportPanel.tsx`

Settings defaults: `exportIncludeNotes`, `exportIncludeTags`, `exportIncludeCulturalNotes`, `exportIncludeImageReferences` in `sigilvein-settings-v3`.
