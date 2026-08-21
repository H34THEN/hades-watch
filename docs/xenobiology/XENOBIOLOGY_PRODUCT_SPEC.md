# Xenobiology Product Spec

## Overview

Xenobiology is a shared Hades Watch domain with two presentation surfaces:

| Surface | Route | Audience | Purpose |
|---------|-------|----------|---------|
| **Xenobiome Forge** | `/xenobiology` (canonical) | Approved operatives (Arcane) | Private field work, record drafting, Compendium prep |
| **Xenobiology Compendium** | `/compendium` | Public-readable foundation | Registered discoveries, naming claims, discoverer records |

Arcane registry alias: `/arcane-tools/xenobiome-forge` → redirects to `/xenobiology`.

## Canonical terminology

- **Xenobiology** — ecosystem name
- **XENOBIOME FORGE** — Arcane field terminal (website + companion brand)
- **XENOBIOLOGY COMPENDIUM** — public archive
- **Xenobiome Forge companion** — offline-first Android field terminal (not “the Android app” in primary copy)

## Entity categories

Fauna, Flora, Biomes, Planets, Ecosystems, Clades — defined in `src/lib/xenobiology/catalog.ts`.

## Phase 1 scope (complete)

- Navigation (Arcane + MMO)
- Forge dashboard with capability statuses
- Compendium landing + category scaffolds
- Shared domain types and capabilities
- Privacy and Reliquary boundary copy
- Integration documentation skeleton
- `GET /api/xenobiology/v1/capabilities`

## Phase 1 non-goals

- Prisma models / migrations
- Discovery claims or naming workflows
- Specimen fingerprints (hashing)
- Media uploads
- Companion OAuth / PKCE
- Field Encounter verification
- Fake specimen or discoverer data

## Core principles

1. **Private by default** — nothing becomes public without explicit publish action.
2. **Attribution, not ownership** — discovery claims credit discoverers; they are not property deeds.
3. **Names can change. Identity persists.** — future specimen fingerprints are content-derived, not name-derived.
4. **Reliquary stays local** — companion vault credentials never sync to Hades Watch.

## Profile integration (future)

Future **XENOBIOLOGY DOSSIER** sections on public/profile pages:

- Discoveries, Named Species, Flora Cataloged, Biomes Charted, Planets Surveyed
- Field Encounters, Workshop Discoveries, Featured Field Plates
- Clades Founded, Naming Claims

Insertion point: existing dossier/profile architecture — see `docs/PROFILE_DOSSIER.md`. No profile schema changes in Phase 1.
