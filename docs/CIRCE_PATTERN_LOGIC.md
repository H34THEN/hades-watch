# CIRCE Pattern Logic

Implementation: `src/lib/circe/patterns.ts`

Observations (non-diagnostic):

| Pattern | Threshold | Category |
|---------|-----------|----------|
| Repeated body area | 2+ in period | body |
| L1 family repeat | 2+ in period | tone |
| Repeated tone | 2+ in period | tone |
| High intensity | 2+ entries with intensity ≥ 8 | intensity |
| Muted colors | 3+ entries with `colorSaturationLabel = muted` | color |
| Color family trend | 3+ same family | color |
| Color temperature trend | 3+ same temperature | color |
| Regulation use | 1+ regulation entries | regulation |

Patterns page supports `?range=today|week|month|all` and `?category=body|tone|color|intensity|regulation|all`. Observations may link to filtered review.

Every card includes “This is only an observation.” or equivalent.

## Phase 3 UI

Patterns page shows summary mini-graphs (color families, body areas, strongest intensity) for the selected range, plus links to Review and Color Strands.

No predictions or diagnoses.
