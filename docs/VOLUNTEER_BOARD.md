# Volunteer Board

The Volunteer Board at `/community/volunteer` is a card-based Help Exchange for offering skills, requesting assistance, and coordinating through privacy-aware signal threads.

## Routes

| Route | Purpose |
|-------|---------|
| `/community/volunteer` | Board landing — filters, cards, CTAs |
| `/community/volunteer/offer` | Offer Work flow |
| `/community/volunteer/request` | Request Assistance flow |
| `/community/volunteer/my-signals` | User listings and responses |
| `/community/volunteer/messages` | Message thread inbox |
| `/community/volunteer/messages/[threadId]` | Signal thread detail |
| `/community/volunteer/listings/[listingSlug]` | User offer/request detail |
| `/community/volunteer/opportunities/[opportunitySlug]` | Steward opportunity detail |

Legacy `/community/volunteer/[opportunitySlug]` redirects to `opportunities/`.

## Models

- `VolunteerOpportunity` — steward/system templates (`isStarterSeed`)
- `VolunteerResponse` — responses to steward opportunities
- `VolunteerListing` — user offers and requests
- `VolunteerListingResponse` — private responses to listings
- `VolunteerMessageThread` / `VolunteerMessage` — on-platform relay after acceptance

## Privacy

- No phone, email, or address required
- Content safety checks block common contact/harm patterns
- Public listings and sensitive requests go to **Steward Review** via `/admin/archivist`
- Message threads open only after listing owner accepts a response (when contact mode allows)

## Seed

```bash
npm run db:seed:volunteer-board
```

Seeds 10 steward opportunity templates only — no fake user listings or conversations.

## Related

- [HELP_EXCHANGE.md](./HELP_EXCHANGE.md)
- [PRIVACY_SAFE_MESSAGING.md](./PRIVACY_SAFE_MESSAGING.md)
