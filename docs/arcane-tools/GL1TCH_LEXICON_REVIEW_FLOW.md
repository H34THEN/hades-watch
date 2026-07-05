# GL1TCH LEXICON — Review Flow

## User submission

1. Authenticated operative visits `/arcane-tools/gl1tch-lexicon/suggest`
2. Fills term, meaning, optional category/variants/context/safety concern
3. Confirms review consent
4. Submission created with `status: pending`
5. User tracks status at `/arcane-tools/gl1tch-lexicon/my-submissions`

## Admin review

### Archivist feed

Source type: `glitch_lexicon_submission`

Pending items appear in `/admin/archivist` with quick actions:

- **Approve Term** — creates or merges term, writes change entry
- **Reject** — requires note
- **Needs Revision** — requires note
- **Open Lexicon Review** — `/admin/gl1tch-lexicon`

### Dedicated review page

`/admin/gl1tch-lexicon` — full review panel with risk level selection on approve.

## Approve behavior

- If slug exists: merge meaning/context, `meaning_shift` change, submission `merged`
- If new: create term with `sourceType: submission`, `new_term` change, submission `approved`

## Reject / needs revision

Updates submission status and `reviewNote`; no term published.

## Audit

Archivist quick actions write `archivist.action` audit logs with `targetType: glitch_lexicon_submission`.

## Integration

- `src/lib/queries/archivist-action-feed.ts` — feed ingestion
- `src/lib/actions/archivist-feed.ts` — quick action handler
- `src/lib/arcane-tools/gl1tch-lexicon-actions.ts` — `submitGlitchLexiconTerm`, `reviewGlitchSubmission`
