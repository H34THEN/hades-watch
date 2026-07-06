# SIGILVEIN → CIRCE Journal Echo

Optional, private, **one-way** handoff from a saved SIGILVEIN reading to CIRCE.

## Not merged

- SIGILVEIN and CIRCE data systems remain separate
- No automatic analysis of rune readings as emotions
- No CIRCE entry without explicit user click + confirmation

## Button locations

- **Saved reading detail** — `SigilveinCirceEchoButton` (Echo to CIRCE Journal)
- **Cast result step** — optional collapsible `SigilveinCirceJournalSavePanel` with mood color/tag fields

Copy: *This creates a private note only. It does not analyze, diagnose, or decide what the reading means.*

## Flow

1. User confirms dialog
2. Prefilled note stored in `sessionStorage` (`sigilvein-circe-echo-v1`)
3. Navigate to `/arcane-tools/circe/journal/new?source=sigilvein`
4. `QuickNoteForm` loads draft; user edits and saves as private quick note

## Prefill shape

```
SIGILVEIN Echo

Spread: [Spread Title]
Question: [Question]
Glyphs: [Rune names + orientations]

Vein Question:
[Main reflection prompt]

Note:
[Optional journal notes]
```

## Code

- `src/lib/arcane-tools/sigilvein/circe-echo.ts`
- `src/components/arcane-tools/sigilvein/SigilveinCirceEchoButton.tsx`
- `src/components/arcane-tools/sigilvein/SigilveinCirceJournalSavePanel.tsx`
- `src/components/circe/QuickNoteForm.tsx` — draft loader
