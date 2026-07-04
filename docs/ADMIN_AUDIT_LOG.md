# Admin Audit Log

Hades Watch uses `writeAuditLog()` in `src/lib/audit.ts` with persisted `AuditLog` rows.

## Archivist feed actions

Quick actions from `/admin/archivist` log as:

- `action: archivist.action`
- `metadata.archivistFeed: true`
- `metadata.archivistAction` — quick action id (`grant_reward`, `approve`, `reject`, `request_revision`, etc.)
- `metadata.title`, `metadata.previousStatus`, `metadata.newStatus`
- `targetType` / `targetId` — source record

Legacy delegated reviews may also log native audit types (e.g. `net_neighbor.review`, `mission.review.approve`).

## Viewing logs

- `/admin/audit` — full audit console (Owner/Admin)

No separate `AdminActionLog` model — reuse existing audit infrastructure.
