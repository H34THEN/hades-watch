# Privacy-Safe Messaging (Volunteer Board)

Volunteer Board messaging is scoped to **accepted listing connections** only.

## Models

- `VolunteerMessageThread` — links listing owner + responder
- `VolunteerMessage` — on-platform bodies only (no attachments in MVP)

## Rules

- Threads open when listing owner **accepts** a response and `contactMode` is `MESSAGE_THREAD_AFTER_ACCEPTANCE`
- Participants only: listing owner, responder, moderators on report
- Content safety checks on send (no phone/email/credential patterns)
- `ModerationReport` can target `VolunteerListing` via report action on detail page

## Not in MVP

- Arbitrary user-to-user DMs
- File attachments
- External contact pressure CTAs
- Admin casual browsing of private threads (report-driven review only)

## UI

- Inbox: `/community/volunteer/messages`
- Thread: `/community/volunteer/messages/[threadId]`
