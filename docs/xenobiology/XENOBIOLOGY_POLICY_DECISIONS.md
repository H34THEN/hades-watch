# Xenobiology Policy Decisions

Major community-policy questions are recorded here. Phase 1 does not require resolution.

Status key: **OPEN** | **RECOMMENDED** | **APPROVED**

| Question | Status | Notes |
|----------|--------|-------|
| Can every Workshop specimen eventually be claimed? | OPEN | Balance openness vs spam |
| Daily Workshop claim limit? | OPEN | Rate limiting TBD |
| Lifetime claim considerations? | OPEN | Per-account caps |
| Account-age requirement for claims? | OPEN | Anti-abuse |
| Email verification requirement? | OPEN | Align with site verification |
| Do incomplete claims expire? | OPEN | Draft claim TTL |
| What happens to discoveries when an account is deleted? | OPEN | Attribution vs anonymization |
| Can public discoveries be removed? | OPEN | Moderation / retraction |
| Can discoverer attribution be anonymized? | OPEN | Privacy requests |
| Can moderators rename records? | OPEN | Scientific vs community names |
| Are duplicate common names allowed? | OPEN | Common vs scientific names |
| Are scientific-style names globally unique? | OPEN | Binomial-style registry |
| Can discovery credit transfer? | OPEN | Disputes, collaboration |
| Co-discoverer support? | OPEN | Multi-attribution |
| Collaborator support? | OPEN | Shared field journals |
| Can Field Encounters outrank Workshop discoveries? | OPEN | Provenance priority |
| Are naming rights permanent? | OPEN | Renaming policy |
| AI-generated public art policy? | OPEN | Disclosure requirements |
| AI-assistance label policy? | OPEN | Mandatory labels? |
| Are prompts private by default? | RECOMMENDED | Yes — align with Forge privacy |
| Copyright complaint process? | OPEN | DMCA / moderation flow |
| Unlisted access semantics? | OPEN | Direct link vs search exclusion |
| Question | Status | Notes |
|----------|--------|-------|
| Private server record storage policy? | **APPROVED** | Owner-scoped, private by default, not E2E encrypted, not Reliquary |

## Approved architectural decisions (Phase 1)

| Decision | Status |
|----------|--------|
| Discovery claim is attribution, not ownership | APPROVED (copy) |
| Public publish is explicit opt-in | APPROVED |
| Reliquary never syncs to server | APPROVED |
| Specimen fingerprint ≠ display name | APPROVED (design) |
| Single shared domain layer for Forge + Compendium | APPROVED |

Owner review required before Phase 2 migration and claim APIs.
