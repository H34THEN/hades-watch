# Public Works Board

Community task board for improving Hades Watch — repair, documentation, accessibility, assets, and QA.

## Routes

- `/community/public-works` — board with type, difficulty, and search filters
- `/community/public-works/[taskSlug]` — task detail + submission form

## Models

- `MmoPublicWorksTask` — 15 seeded tasks
- `MmoPlayablePrompt` slug `public-works-task-submit` — generic submission prompt
- `MmoPlayableSubmission` with `proofText = taskSlug` links submission to task

## Seed

```bash
npm run db:seed:public-works
```

Tasks and reward mappings in `src/lib/mmo/expanded-play-seed-data.ts`.

## Submission behavior

- Requires operative approval
- Creates `PENDING` submission + private Field Log
- Queues `PENDING_REVIEW` rewards mapped to task slug (e.g. `pw-contrast-note`)
- Archivist approve grants rewards and publishes safe Field Log summary (no proof body)

## Reward examples

| Task slug | Reward |
|-----------|--------|
| `pw-broken-link-note` | `public-works-first-step` badge |
| `pw-contrast-note` | `safety-lantern-scribe` badge |
| `pw-docs-cleanup` | `archive-maintainer` badge |
| `pw-mobile-qa-rooms` | `field-tester` badge |
| `pw-neighbor-button` | `net-neighbor-scout` badge |

## Safety

- No exploit details, passwords, tokens, or private screenshots in public submissions
- Security issues must use private admin-safe channels
- Avatar concepts use **Fictional Props & Tech Gear** only (no weapons category)
