# CIRCE Regulation Tools

Seeded slugs and routes:

| Slug | Route | Status |
|------|-------|--------|
| `breathing` | `/arcane-tools/circe/regulate/breathing` | Full visual pacer |
| `body-anchor` | `/arcane-tools/circe/regulate/body-anchor` | Step flow |
| `54321` | `/arcane-tools/circe/regulate/54321` | Step flow |
| `sensory-reset` | `/arcane-tools/circe/regulate/sensory-reset` | Dim step flow |
| `bilateral-tap` | `/arcane-tools/circe/regulate/bilateral-tap` | L/R pulse pacer |

Saved sessions create `CirceEntry` with `entryMode = REGULATION`.

## Phase 5 session memory

- Reflection → **Regulate Now** preserves `sourceEntryId` through tool links
- Completion routes to `/arcane-tools/circe/regulate/saved/[entryId]`
- Optional **Did this help?** follow-up (`yes`, `a_little`, `not_sure`, `not_today`, `skipped`)
- Low-stimulation mode softens breathing glow and bilateral tap animation

No EMDR or treatment claims. Copy: “Follow the pulse if useful.”
