# Hades Watch Roadmap

## Phase 1 — Complete

- Foundation (Next.js, TypeScript, Tailwind, shadcn/ui)
- Layout and theme system (8 themes)
- Public pages and scaffolding
- Prisma schema and PostgreSQL setup

## Phase 2 — Complete

- Credentials auth (Auth.js / NextAuth v5)
- Invite-only registration
- Role-based route protection
- Profile settings and theme persistence
- Database seeding (roles + dev invites)
- Audit logging
- Admin invite management foundation
- Deployment documentation

## Phase 3 — Complete

- Transmissions (announcements) system with role targeting
- Event calendar foundation
- Jitsi meeting link scaffolding
- Admin transmission and event management
- Moderation model foundations (reports, notes)
- Text MMO model stubs (Character, Faction, Quest)
- Secret message / dead-drop model stubs
- Dashboard integration for transmissions and events

## Phase 4 — Complete

- Full moderation workflow
- Character, factions, missions (lightweight)
- Lore archive and unlocks
- Dead drops and ciphers (roleplay only)
- Admin expansion for game systems
- Dashboard integration for MMO/archive/dead drops

## Phase 5 — Complete

- Environment validation (`src/lib/env.ts`)
- Rate limiting foundation (in-memory, single-instance)
- Security headers (Next.js config + CSP starter)
- Email verification groundwork (tokens, routes, profile UI)
- Password reset groundwork (tokens, routes)
- Email abstraction (SMTP-ready, dev fallback)
- Mission participation (join/leave/complete)
- Faction approval workflow (admin requests page)
- Cipher solution flow with hashed answers
- Admin user management improvements (disable/enable, verification status)
- Audit log filters (`/admin/audit`)
- Launch checklist (`/admin/launch`)
- Health check (`/api/health`)
- Deployment templates (Dockerfile, docker-compose.example.yml)
- VPS runbook, backups doc, launch checklist

## Phase 6A — Complete

- Production `.env.example` with launch checklist comments
- `npm run db:deploy` and `npm run db:bootstrap` scripts
- Production-safe Owner bootstrap script
- Dockerfile improvements (non-root, healthcheck, standalone)
- Docker Compose example (localhost binding, health checks)
- Deployment runbooks:
  - `docs/SYSTEMD_DEPLOYMENT.md`
  - `docs/DOCKER_DEPLOYMENT.md`
  - `docs/NGINX.md`
  - `docs/POSTGRES_PRODUCTION.md`
  - `docs/CLOUDFLARE.md`
  - `docs/EMAIL.md`
  - `docs/ADMIN_BOOTSTRAP.md`
  - `docs/SMOKE_TESTS.md`
  - `docs/ROLLBACK.md`
- Updated `docs/DEPLOYMENT.md`, `docs/VPS_RUNBOOK.md`, `docs/LAUNCH_CHECKLIST.md`

## Phase 6B — Live

- Production deployment at `https://hadeswatch.com`
- Standalone Next.js + systemd + Nginx + Cloudflare

## Phase 7 — Profile Identity + Media Layer

- Spotify playlist embed on `/profile` (iframe, no OAuth)
- Dossier identity: titles, badges, clearance, faction display
- Invite lineage (`InviteRedemption` model)
- Operational history: missions, ciphers, lore unlocks
- See `docs/PROFILE_DOSSIER.md`

## Phase 10 — Navigation Refactor

- Grouped header navigation: Command, MMO, Archive, Social, Account
- Mobile slide-out drawer (`Open Underwatch Menu`) — logout moved into account section
- Desktop compact dropdown groups + optional collapsible sidebar (localStorage preference)
- Permission-aware links (admin/moderator/approved/pending)
- See `src/lib/navigation/config.ts`

## Phase 12 — Profile Worlds & Avatar Builder

- **Profile Worlds** — full-width `/profile` with dossier panels + dominant mirror chamber HUD
- **Edit** — `/profile/edit` for HTML/CSS, RSS, uploads, world metadata
- **Avatar Builder** — `/profile/avatar` with poses, custom part uploads, HUD preview
- **Base downloads** — `/profile/avatar/bases` for official creator parts
- **Avatar Forge GPT** — `/profile/avatar/forge` request + unlock-code gate; Owner review at `/admin/avatar-forge-access`
- **Prompt reference** — `docs/AVATAR_PROMPT_REFERENCE.md`, `docs/avatarPrompts/`
- **Asset registry** — `npm run assets:migrate` + `npm run assets:registry` → `src/lib/avatar/avatar-imported-registry.ts`
- **Public profiles** — `/profile/[callsign]` by `Character.callsign`; auto-provisioned from codename
- **Callsign backfill** — `npm run db:backfill:profile-slugs`
- **Canonical seed** — `npm run db:seed` / `db:release` via `prisma/scripts/seed-all.ts`
- Models: `UserAvatar` (pose, customPartIds), `AvatarUserPart`, `UserProfileAsset`, `UserProfileCustomization`
- See `docs/PROFILE_WORLDS.md`, `docs/PROFILE_WORLD.md`, `docs/AVATAR_BUILDER.md`
- **Mission Records** — completed participations + badges under Mirror Chamber — [MISSION_RECORDS_MODULE.md](./MISSION_RECORDS_MODULE.md)
- **Signal Soundtrack** — right-stack broadcast panel under Mission Records — [PROFILE_WORLD_MODULES.md](./PROFILE_WORLD_MODULES.md)
- **Mission completion pipeline** — [MISSION_COMPLETION_PIPELINE.md](./MISSION_COMPLETION_PIPELINE.md)
- **Field Log + Reward visibility** — `/mmo/field-log`, `/profile/dossier/history`, `RewardGrant` model — [REWARD_GRANTS.md](./REWARD_GRANTS.md)

## Phase 11 — Old-Web Social Features

- **Chat Rooms** (`/chat`) — HTTPS-protected temporary chat, 5 AIM-style rooms, 24h retention, alias support
- **Net Neighbors** (`/net-neighbors`) — full HUD banner wall, signal button builder, admin drag-reorder — [NET_NEIGHBORS.md](NET_NEIGHBORS.md)
- **Support placeholder** — footer → `/support`
- **Profile Relic Zone** (`/profile`) — sandboxed MySpace-style HTML/CSS/RSS in iframe (no user JS)
- Admin review: `/admin/social`
- Seed: `db:seed:chat`; cleanup: `db:cleanup:chat`
- See `docs/SOCIAL_FEATURES.md`

## Phase 10 — First Descent Mission Pack

- **Mission Pack I: First Descent Protocols** — five nonviolent real-world readiness support missions
- Cross-faction completion: any approved operative may complete any mission to support a faction
- Faction support reputation on verified mission completion (no primary-faction requirement)
- Component badges + mission completion badges on operative dossier (square placeholders, verification status)
- Private proof packets — reviewer-only; never on public profile
- Routes: `/mmo/missions`, `/mmo/missions/[slug]`
- Admin/moderator review: `/admin/missions`
- Seed: `db:seed:missions:first-descent` (production-safe, idempotent)
- Canonical lore: `docs/missions/FIRST_DESCENT_PROTOCOLS.md`

## Phase 12 — New Operative Onboarding

- **Guided path** at `/mmo/onboarding` (alias `/mmo/new-operative`)
- **Real progress** from mission completions, Dead Drops, Daily Signals, Field Logs, and RewardGrants
- **Manual marks** via `OnboardingProgress` for dossier review, profile visit, field log viewed
- **First Descent gateway** at `/mmo/missions/first-descent`
- **Completion rewards:** New Operative badge, Underwatch Initiate title, Pomegranate Gate Fragment, signal pin
- Hub cards on `/mmo`, `/mmo/play`, `/dashboard`
- Seed: `db:seed:onboarding-rewards`; migration: `20260704180000_onboarding_progress`
- Docs: [NEW_OPERATIVE_ONBOARDING.md](NEW_OPERATIVE_ONBOARDING.md)

## Phase 11 — Underwatch Civic Action Protocols

- **Mission Pack II:** nine safe, legal, nonviolent civic action support missions
- **Source confidence:** `adjacent` / `inferred` / `direct` tracked per mission for provisional conversion upgrades
- **Cross-faction completion:** any approved operative may complete any support mission
- **Faction support reputation:** awards standing with the supported faction, not necessarily primary faction
- **Profile mission badges:** square placeholders grouped by faction on operative dossier
- **Private proof packets:** reviewer-only; never displayed on public profile or mission pages
- **Nonviolent mission review:** admin/moderator approve/reject with audit logging
- Seed: `db:seed:missions:underwatch-civic-action` (production-safe, idempotent)
- Canonical design: `docs/missions/UNDERWATCH_CIVIC_ACTION_PROTOCOLS.md`

## Phase 12 — First Cipher Set (C1PH3R CR4K3R)

- Five playable cipher missions at `/ciphers` and `/ciphers/[slug]`
- C1PH3R CR4K3R badge chain on profile dossier (category: Ciphers)
- Server-side hashed answer verification and lore unlock text after solve
- Avatar and mission badge assets migrated to `public/avatar-assets/` and `public/badge-assets/`
- Seed: `db:seed:ciphers:first-set`
- Canonical source: `docs/ciphers/FIRST_CIPHER_SET.md`

## Phase 8 — Out-of-Band Beta Verification

- No-email beta access model (`docs/BETA_ACCESS_MODEL.md`)
- User account status: Pending / Approved / Rejected
- Optional invite-bound safety number / fingerprint verification
- Auto-approve on verification match
- Admin approval queue at `/admin/users`
- `/pending-approval` for queued operatives

## Phase 9 — Chthonic Uprising Factions

- Parent alliance + five baseline cells (canonical lore)
- `FactionPosition` ranks separate from site roles
- Badge models and faction page lore display
- Admin user assignment: role, status, faction, position
- Profile dossier: faction position, reputation, DB badges
- Seed: `db:seed:factions`, `db:seed:test-users` (explicit)
- Cleanup: `db:cleanup-test-users` before production
- Chthonic Command: `/admin/factions/command` — see `docs/CHTHONIC_COMMAND.md`
- Canonical fallback prevents faction 404 when seed not run
- See `docs/FACTIONS.md`, `docs/TEST_USERS.md`, `FactionsLoreBuilder.md`
- **Origin dossier added:** `docs/lore/CHTHONIC_UPRISING_ORIGIN.md`
- **Archive lore:** `the-chthonic-uprising` (Dead Index testimony from Heathen)
- **Character lore:** six Chthonic leader dossiers — see `docs/ARCHIVE_LORE_TAXONOMY.md`
- **Archive taxonomy:** lore sections + State of Affairs + Ghost in Tech — see `docs/ARCHIVE.md`, `docs/GHOST_IN_TECH.md`
- **Ghost in Tech:** full-width repo card library with search/filter/sort (`ArchiveRepoCard`)
- **State of Affairs:** EFF starter links seeded via `db:seed:archive`
- **Alliance page:** `/mmo/factions/chthonic-uprising` surfaces origin excerpts

## Phase 10 — Owner Signal Deck & Alliance Assignment

- **Media models:** `MediaAlbum`, `MediaTrack` with visibility tiers
- **Owner Signal Deck:** `/admin/media`, `/admin/media/upload` (Owner upload only)
- **Signal Player:** global corner player, collapsed by default, no autoplay
- **Chthonic alliance membership:** Owner-only assignment; blocks self-join on alliance
- **Profile dossier:** alliance mark shown separately from cell faction
- **Docs:** `docs/MEDIA_PLAYER.md`
- **Seed:** `db:seed:factions` assigns Owner → Chthonic Uprising `LEADER` / The Archivist

## Phase 11 — Community Signals (MMO Hub Phase 2)

- **Community hub:** `/community` landing with reputation panel
- **Community Builder:** moderated submission intake at `/community/builder`
- **Forums:** categories, threads, comments, reactions at `/community/forums`
- **Forum identity:** relay masks, safe signatures/buttons, quote notifications at `/profile/forum`, `/notifications`
- **Layout system:** `PageShell` variants — see `docs/LAYOUT_SYSTEM.md`; pass 3 widened character, chat, net-neighbors, dead-drops, moderation, admin ops pages
- **Field Care Dead Drops:** `/dead-drops` seeded readiness prompts — see `docs/REAL_WORLD_READINESS_DEAD_DROPS.md`
- **Archivist Administrator:** `/admin/archivist` unified Owner/Admin action feed — see `docs/ARCHIVIST_ADMINISTRATOR.md`
- **Volunteer board:** opportunities + responses at `/community/volunteer`
- **Guilds:** request, approval, membership at `/community/guilds`
- **Canon lore tiers:** submissions at `/community/lore`
- **Player recognition:** public board at `/community/recognition`
- **Reputation events:** `ReputationEvent` model with daily caps
- **Admin:** `/admin/community` review queues
- **Seed:** `db:seed:community-signals` (categories + volunteer calls, no fake users)
- **Docs:** `docs/COMMUNITY_SIGNALS.md` and related guides
- **Forum Quests:** playable loop at `/community/forums/quests` — see `docs/FORUM_QUESTS.md`
- **Guild Projects:** templates + member submissions — see `docs/GUILD_PROJECTS.md`
- **Seeds:** `db:seed:forum-quests`, `db:seed:guild-projects`
- **Volunteer Board / Help Exchange:** `/community/volunteer` — see `docs/VOLUNTEER_BOARD.md`
- **Seed:** `db:seed:volunteer-board`
- **CIRCE / Arcane Tools:** private mood & body telemetry at `/arcane-tools/circe` — see `docs/CIRCE_WEB_INTEGRATION.md`, `docs/ARCANE_TOOLS.md`
- **CIRCE Phase 2:** L1/L2/L3 taxonomy, color field picker, review filters, patterns/body-map polish — see `docs/CIRCE_EMOTION_TAXONOMY.md`, `docs/CIRCE_COLOR_SYSTEM.md`
- **CIRCE Phase 3:** grouped body check-in, color strands, HUD analytics — see `docs/CIRCE_BODY_CHECKIN.md`, `docs/CIRCE_COLOR_STRANDS.md`, `docs/CIRCE_ANALYTICS_DASHBOARD.md`
- **CIRCE Phase 4:** private journal, calendar, codex, signal cards, display modes, Specter — see `docs/CIRCE_PRIVATE_JOURNAL.md`, `docs/CIRCE_EMOTION_CODEX.md`
- **CIRCE Phase 5:** regulation session memory, helpfulness analytics, export v2, device sync prep — see `docs/CIRCE_REGULATION_SESSION_MEMORY.md`, `docs/CIRCE_WHAT_HELPED_ANALYTICS.md`, `docs/CIRCE_EXPORT_SCHEMA.md`
- **0RVCL3:** Arcane Tools tarot reader + guided reading flow, Underwatch Cross 5-card spread — see `docs/arcane-tools/0RVCL3_READER.md`
- **SIGILVEIN:** Elder Futhark rune reader, 11 spreads, Clear/Shadow orientation, private ledger — see `docs/arcane-tools/SIGILVEIN_READER.md`
- **SIGILVEIN Phase 2:** EVA-theme 512×512 PNG rune assets, scatter cast surface, custom backgrounds — see `docs/arcane-tools/SIGILVEIN_ASSETS.md`
- **SIGILVEIN Phase 3:** Daily Glyph, Signal Ledger v2 (search/tags/export), reading replay, optional CIRCE Journal Echo — see `docs/arcane-tools/SIGILVEIN_DAILY_GLYPH.md`
- **SIGILVEIN Phase 4:** Rune themes (`eva-theme`, `k0r3-v31ns` default unlocked; future themes via rewards), Clean View, `/cast` alias — see `docs/arcane-tools/SIGILVEIN_THEMES.md`, `docs/arcane-tools/SIGILVEIN_UI_POLISH.md`, `docs/arcane-tools/SIGILVEIN_CLEAN_VIEW.md`
- **Homepage split:** `/` renders public gate (logged out), pending gateway (logged in, unapproved), or Underwatch Command dashboard (approved) — see `docs/HADES_WATCH_HOMEPAGE_EXPERIENCE.md`
- **GL1TCH LEXICON:** algospeak / leetspeak glossary — see `docs/arcane-tools/GL1TCH_LEXICON.md`
- **AUXILIARY PANZER:** tabletop character dossier builder + Play Table Mode, level-up, trackers — see `docs/arcane-tools/AUXILIARY_PANZER_IMPLEMENTATION.md`
- **K0R34D3R:** RSVP focused reading — paste, PDF, EPUB, article links, private 5-item shelf — see `docs/arcane-tools/K0R34D3R_WEB_TOOL.md`, `docs/arcane-tools/K0R34D3R_DEPLOYMENT_CHECK.md`
- **Seed:** `db:seed:circe`, `db:seed:gl1tch-lexicon`

## Phase 12 — Text MMO Playable Loops

- **Five core rooms:** Underwatch Town Square, Dead Drop Terminal, Oracular Relay, Faction Floors, Archive Terminal
- **Routes:** `/mmo/rooms`, `/mmo/dead-drops`, `/mmo/field-log` + detail pages
- **Models:** `MmoRoom`, `MmoDeadDrop`, `MmoFieldLog`, loot/lore grants (separate from phase-4 `/dead-drops`)
- **Rewards:** reputation, badges, loot, lore unlocks; review-required submission flow
- **Admin:** `/admin/mmo-submissions`
- **Seed:** `db:seed:text-mmo`
- **Docs:** [TEXT_MMO_PLAYABLE_LOOPS.md](TEXT_MMO_PLAYABLE_LOOPS.md), [TEXT_MMO_IMPLEMENTATION_NOTES.md](TEXT_MMO_IMPLEMENTATION_NOTES.md)

## Phase 13 — MMO Seed Data & Reward System

- **Seed data:** starter guilds, volunteer opportunities, builder prompts, recognition templates, titles, badges, loot, avatar unlocks, reward mappings, faction pools
- **Admin:** `/admin/rewards`, grant console, per-user rewards, pool viewers
- **Docs:** [MMO_SEED_DATA_AND_REWARD_SYSTEM.md](MMO_SEED_DATA_AND_REWARD_SYSTEM.md), [MMO_REWARDS_IMPLEMENTATION_NOTES.md](MMO_REWARDS_IMPLEMENTATION_NOTES.md)
- **Seed:** `db:seed:mmo-rewards`

## Phase 14 — Dice Against the Fates (MVP)

- **Routes:** `/mmo/dice/*` — Fates, Cerberus, Practice, Daily Thread, ledger, rewards, rules
- **Economy:** Edicts (`UserWallet.silverEdicts`), 100 Silver = 1 Gold display
- **Server-authoritative rolls** with daily limits and economy caps
- **Integrations:** MMO hub, homepage Thread Table module, profile dossier, admin Edict grants
- **Deferred:** Charon's Crossing, High Omen Table
- **Seed:** `db:seed:dice`
- **Docs:** [mmo/DICE_AGAINST_THE_FATES.md](mmo/DICE_AGAINST_THE_FATES.md), [mmo/DICE_GAME_IMPLEMENTATION.md](mmo/DICE_GAME_IMPLEMENTATION.md)

## Phase 15 — Asclepian Atlas (MVP)

- **Routes:** `/arcane-tools/asclepian-atlas/*` — check-in, history, patterns, settings
- **Private body map** with front/back/left/right SVG placeholders + region fallback
- **Standalone from CIRCE** — opt-in echo scaffold only
- **Migration:** `20260711140000_asclepian_atlas`
- **Nav/registry:** `src/lib/arcane-tools/registry.ts` — hub card + ARCANE dropdown + homepage links
- **Deploy:** see [DEPLOYMENT_MIGRATION_REPAIR_20260629220000.md](DEPLOYMENT_MIGRATION_REPAIR_20260629220000.md), [arcane-tools/ASCLEPIAN_ATLAS_DEPLOYMENT_CHECK.md](arcane-tools/ASCLEPIAN_ATLAS_DEPLOYMENT_CHECK.md)
- **Docs:** [arcane-tools/ASCLEPIAN_ATLAS_FULL_BODY_CHECK_IN.md](arcane-tools/ASCLEPIAN_ATLAS_FULL_BODY_CHECK_IN.md)

## Xenobiology Phase 2 — Fingerprint + Private Records (in progress)

- **Migration:** `20260821100000_xenobiology_discovery_foundation`
- **Fingerprint protocol v1** — SHA-256, NFC, deterministic canonicalization
- **Private field records** — `/xenobiology/new`, `/xenobiology/my-records`, `/xenobiology/record/[id]`
- **Registry foundation** — `XenobiologyRegistryEntry` (global fingerprint uniqueness), `XenobiologyDiscoveryClaim`
- **Tests:** `npm run test:xenobiology`
- **Next:** Atomic first-discovery registration + Compendium publication (Phase 3)

## Xenobiology Phase 1 — Foundation (complete)

- **XENOBIOME FORGE** — `/xenobiology` — Arcane field terminal (approved users); private-by-default copy; Reliquary boundary
- **XENOBIOLOGY COMPENDIUM** — `/compendium` — public archive foundation; six category scaffolds
- Shared domain: `src/lib/xenobiology/`
- Capabilities API: `GET /api/xenobiology/v1/capabilities`
- **No Prisma migration** in Phase 1 (UX + contracts before schema freeze)
- Docs: `docs/xenobiology/*`, `integration/xenobiology/`
- **Next:** Fingerprint protocol + Prisma discovery foundation (Phase 2)

## Underwatch Intelligence Phase 1A — EID0LON scaffolding (complete)

- **EID0LON** — `/arcane-tools/eidolon`
- Shared domain: `src/lib/ai/` (agents, skills, templates, providers)
- API: `/api/ai/v1/*`

## Underwatch Intelligence Phase 1B — Live Ollama gateway (complete)

- Qwen3 4B Instruct 2507 default; reasoning + creative profiles retained
- Buffered streaming, FIFO generation queue, model discovery, normalized errors
- Admin diagnostics: `/admin/intelligence` (read-only)
- **Next:** permissioned tool contracts (Phase 6 Xenobiology integration)

## Xenobiology Phase 6 — EID0LON-assisted synthesis (complete on branch)

- Generation Intent contract + Xenobiologist v2 + agent-scoped tools
- Concept → constraints → deterministic synthesis → enrichment
- **Next:** Phase 7 Companion Bridge + authenticated offline sync

## Future Lore

Planned archive entries and mission chains from the origin dossier:

- The Ledger Purges
- The All-Seeing Census
- The Burning of the Civic Tablets
- The Thunder Casket Crisis
- The Bronze Gate Levies
- Signal Ghosts
- Underwatch

## Future

- Wire SMTP transport (nodemailer or provider SDK)
- Distributed rate limiting (Redis/Upstash) if multi-instance
- Spotify OAuth / Web Playback SDK
- Public dossier pages
