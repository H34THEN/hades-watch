# Xenobiology Naming Moderation

Moderators review canonical name proposals at `/admin/xenobiology/naming`.

## Allowed actions

- **Approve** — atomically sets registry canonical fields, creates name history, clears active slot
- **Reject** — requires reason category and discoverer-visible feedback; active slot clears

## Not allowed in Phase 4

- Arbitrary moderator rewriting of proposal text
- Auto-hiding names on user reports

Name reports use existing `ModerationReport` with `targetType: xenobiology_canonical_name`.
