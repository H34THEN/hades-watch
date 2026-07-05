# Help Exchange

The Help Exchange is the user-facing layer of the Volunteer Board:

- **Offer Work** — share skills without exposing contact details
- **Request Assistance** — ask for help with privacy shields active
- **Volunteer Opportunities** — steward-curated templates from `VolunteerOpportunity`

## Listing types

| Type | Source | Review |
|------|--------|--------|
| Offer | `VolunteerListing` (`OFFER`) | Public/sensitive → Archivist |
| Request | `VolunteerListing` (`REQUEST`) | Usually requires review |
| Opportunity | `VolunteerOpportunity` | Pre-approved steward templates |

## Status flow

Listings: `DRAFT` → `PENDING_REVIEW` → `ACTIVE` → `MATCHED` / `IN_PROGRESS` → `COMPLETED` / `CLOSED`

Responses: `PENDING` → `ACCEPTED` / `DECLINED` / `NEEDS_REVISION`

## Crisis copy

Hades Watch is not an emergency service. Emergency routing is not implemented.

## Field Logs

Created on safe events only (private for pending review):

- `[callsign] offered skills to the Volunteer Board.`
- `[callsign] filed a volunteer help signal.`
- `[callsign] had a Volunteer Board listing approved.`
- `[callsign] completed a community support signal.`

## Deferred

- Bookmarks/saves
- Guild-only listing visibility enforcement
- Full-site generic DM system
