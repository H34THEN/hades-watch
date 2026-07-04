# Archivist Administrator // Action Feed

Owner/Admin unified inbox at `/admin/archivist` (alias `/admin/action-feed`).

## Purpose

Aggregates pending signals from existing admin/moderation systems into one actionable feed:

- **RewardGrant** (`PENDING_REVIEW`)
- **MissionSubmission** (`Pending`)
- **MmoDeadDropSubmission** (`PENDING`)
- Net Neighbor submissions
- Archive items (`PENDING_REVIEW`)
- Expanded Play submissions
- Moderation reports (Open/Reviewing)
- Community builder / volunteer / guild / lore / Avatar Forge / faction requests

Missing modules are skipped gracefully — the page never crashes on empty sources.

## Permissions

- **Owner / Admin only** for `/admin/archivist` and inline quick actions
- Server-side permission checks on every action (`isAdmin`)
- Moderators use `/moderation` and `/admin/missions` for full proof review

## Inline quick actions

| Source | Grant | Approve | Reject | Revision | Defer | Open |
|--------|-------|---------|--------|----------|-------|------|
| RewardGrant | ✓ | — | ✓ Revoke | — | ✓ | ✓ |
| Mission submission | — | ✓ | ✓ | ✓ | — | ✓ |
| Dead Drop submission | — | ✓ | ✓ | ✓ | — | ✓ |
| Net Neighbor | — | ✓ | ✓ | — | — | ✓ |
| Archive item | — | Publish | Remove | — | — | ✓ |
| Play / Community / Volunteer / Forge | — | ✓ | ✓ | ✓* | — | ✓ |
| Moderation report | — | — | — | — | — | ✓ |
| Guild / Lore / Faction | — | — | — | — | — | ✓ |

\*Where supported by underlying review action.

Reject/revision actions require a review note (audit logged, not shown publicly).

## Audit log

Every Archivist quick action writes `AuditLog` with:

- `action: archivist.action`
- `metadata.archivistFeed: true`
- `metadata.archivistAction`, `metadata.title`, `metadata.previousStatus`, `metadata.newStatus`

Recent handled actions appear in the feed side panel.

## UI

- Full-width `AdminShell` dashboard
- Stats: Pending, Rewards, Missions, Dead Drops, High Priority, Handled Today
- Filters: All, Rewards, Missions, Dead Drops, Archive, Net, Community, Reports, Urgent
- Safe previews only — no private proof bodies in feed cards
- Success: green HUD toast + card glitch/fade away (`prefers-reduced-motion` → simple fade)

## Revalidation

After handling: `/admin/archivist`, `/admin/rewards`, `/mmo/field-log`, `/profile/dossier/history`, `/profile/world`, and source pages.

## Code

- `src/lib/queries/archivist-action-feed.ts` — aggregation + handled actions
- `src/lib/admin/archivist-actions.ts` — reward/mission/dead-drop handlers
- `src/lib/actions/archivist-feed.ts` — server action router
- `src/components/admin/ArchivistActionFeedClient.tsx` — client feed UI

See also [ADMIN_ACTION_FEED.md](./ADMIN_ACTION_FEED.md), [ADMIN_AUDIT_LOG.md](./ADMIN_AUDIT_LOG.md), [REWARD_GRANTS.md](./REWARD_GRANTS.md).
