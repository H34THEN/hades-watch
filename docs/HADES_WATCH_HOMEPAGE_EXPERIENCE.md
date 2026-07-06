# HADES WATCH HOMEPAGE EXPERIENCE

**Suggested save path:** `docs/site/HADES_WATCH_HOMEPAGE_EXPERIENCE.md`

## Purpose

This document is the source blueprint for redesigning the Hades Watch homepage so it behaves differently depending on whether a visitor is logged out or logged in.

The homepage supports two distinct experiences:

1. **Logged-Out Homepage** — public landing page, invitation gateway, lore teaser, and onboarding funnel.
2. **Logged-In Homepage** — personal MMO-style command dashboard for returning members, including daily arcane signals, event calendar surfacing, missions, profile/world updates, Arcane Tools shortcuts, community activity, and personalized next actions.

This document is a design/spec/source document only. It does not include implementation code.

---

## Core Vision

The homepage is the front gate of Hades Watch.

Logged-out visitors should feel like they have found an underground myth-tech society, an invite-only digital occult MMO, a cyberpunk gothic archive, an old-web ritual terminal, a strange community portal, and a living ARG-adjacent world that is mysterious but not confusing.

Logged-in users should feel like they have returned to their personal command console, an MMO town hub, an Arcane Tools dashboard, a quest board, a Field Ledger, an event terminal, a private profile/world control room, and an underworld community dispatch center.

Tone: Hades Watch, underworld cyberpunk, gothic myth-tech, old-web occult terminal, MMO hub, inviting but mysterious, accessible, readable, dramatic without becoming unusable.

Avoid: generic SaaS landing pages, corporate dashboards, plain blog homepages, cluttered game launchers, mystery boxes with no CTA, deterministic spirituality claims, manipulative urgency, and mobile-hostile layouts.

---

## Routing and State Requirements

**Route:** `/`

The homepage should detect the visitor state and render the correct experience.

| Visitor State | Homepage Experience |
|---|---|
| Logged out | Public landing page, invitation gateway, lore teaser, onboarding funnel |
| Logged in but pending | Pending approval gateway with limited public-safe lore and status guidance |
| Logged in and approved | Personal Underwatch command dashboard |
| Moderator/Admin | Command dashboard plus steward shortcuts |
| Owner/Archivist | Command dashboard plus Archivist command layer shortcuts |

### State Requirements

- Logged-out users must never see private member data.
- Pending users should receive clear, non-punitive status messaging.
- Logged-in approved users should see personalized next actions.
- Staff shortcuts should not replace the player-facing dashboard.
- Owner-only shortcuts should remain clearly separated from ordinary play modules.

---

## Experience Split

## Logged-Out Homepage

The logged-out homepage is the outer gate.

It should answer:

- What is Hades Watch?
- Why does it exist?
- What can I do here?
- How do I join?
- What kind of community is this?
- What should I click next?

Primary jobs:

- introduce the world
- communicate invite-only access
- explain the MMO/community concept
- tease factions, missions, ciphers, archive, and avatar identity
- establish nonviolent, privacy-aware community norms
- invite curiosity without confusion

Primary CTAs:

- Request Access
- Sign In
- Explore Public Lore
- View Factions
- Read the Archive

## Logged-In Homepage

The logged-in homepage is the inner gate.

It should answer:

- What should I do today?
- What signals are active?
- What missions or quests need attention?
- What is happening soon?
- What part of my profile/world should I update?
- What tools are available to me?
- What changed in the community?

Primary jobs:

- greet the member by callsign
- surface a daily arcane signal
- show active missions and recommended quests
- show events and transmissions
- show profile/world/avatar actions
- surface Arcane Tools shortcuts
- show faction status and badge progress
- show community activity
- provide clear next actions

Primary CTAs:

- Continue Field Ops
- View Character Dossier
- Update Avatar
- Check Missions
- View Events
- Read New Transmission
- Open Arcane Tools
- Visit Community

---

## Logged-Out Homepage Structure

Recommended section order:

1. Hero / Gate Terminal
2. What Is Hades Watch?
3. Enter the Underwatch
4. The Five Cells
5. MMO Systems Preview
6. Archive / Ciphers / Signals Preview
7. Community and Safety Promise
8. Invitation Gateway
9. Public Lore Footer

---

## Logged-Out Hero / Gate Terminal

### Purpose

Introduce the world, establish the mood, and provide immediate next actions.

### Suggested Copy

```txt
HADES WATCH

What the surface buries, the underworld remembers.

An invite-only myth-tech web MMO and old-web community portal where operatives build identities, join underworld factions, solve ciphers, collect badges, archive lore, and help build the commons after the machine fails.
```

### Suggested CTAs

```txt
Request Access
Sign In
Explore the Archive
View the Factions
```

### Suggested Status Panel

```txt
UNDERWATCH SIGNAL STATUS
Gate: Invitation Required
Archive: Partial Public Access
Ciphers: Training Fragments Available
Factions: Five Founding Cells Active
Transmission: Awaiting Your Signal
```

---

## Logged-Out What Is Hades Watch Section

### Suggested Copy

Hades Watch is a cyberpunk gothic fantasy web MMO, community hub, and living archive. It blends Greek underworld myth, privacy-aware technology, old-web profile culture, puzzles, factions, missions, and community contribution into a shared digital world.

It is not combat-first. Progress is earned through identity building, safe missions, ciphers, lore discovery, creative work, privacy literacy, repair, archiving, mutual aid, and community care.

---

## Logged-Out Invitation Gateway

### Purpose

Explain access without making the site feel closed off or hostile.

### Suggested Copy

```txt
The Underwatch is invite-only while the gates are being built. Request access, sign in with your approved credentials, or explore public lore until your signal is cleared.
```

### Suggested Cards

| Card | Purpose | CTA |
|---|---|---|
| Request Access | Begin invite/onboarding flow | Request Access |
| Sign In | Return to approved account | Sign In |
| Pending Approval | Explain approval state | Check Status |
| Public Archive | Browse safe public lore | Read Archive |

### Pending User Copy

```txt
Your signal has reached the riverbank. Approval is pending. While the gates verify your mark, you may review public lore and prepare your callsign.
```

---

## Logged-Out Faction Preview

### Section Title

```txt
Choose the Cell That Hears You First
```

### Intro Copy

```txt
The Chthonic Uprising is built from five founding cells. Each carries a different kind of survival: care, signal, steadiness, repair, and unruly joy.
```

### Faction Cards

| Faction | Public Teaser |
|---|---|
| Asclepian Veil | Carewear, privacy, harm reduction, and survival as infrastructure. |
| Oracular Circuit | Ciphers, signal literacy, pattern reading, and myth-tech systems work. |
| Myrmidon Grinders | Route stewardship, sturdy workwear, civic support, and reliable hands. |
| Daedalus Foundry | Repair culture, maker tools, avatar assets, and infrastructure that opens doors. |
| Styx Rats | Zines, stickers, public-art weirdness, morale work, and joy that refuses deletion. |

CTA: `View Factions`

---

## Logged-Out MMO Systems Preview

### Section Title

```txt
Not a Game You Escape Into. A World You Help Build.
```

| System | Public Description |
|---|---|
| Character Dossier | Build a callsign, avatar, titles, badges, faction identity, and profile world. |
| Missions | Complete safe, nonviolent readiness, care, creative, archive, and community tasks. |
| Ciphers | Solve fictional puzzle transmissions and unlock Dead Index fragments. |
| Archive | Read lore, recovered fragments, public-interest resources, and faction records. |
| Community | Join moderated forums, Net Neighbors, events, and contribution pathways. |
| Forge | Help create avatar layers, badges, banners, prompts, and world assets. |

---

## Logged-Out Community and Safety Promise

### Suggested Copy

```txt
Hades Watch is fictional, privacy-aware, nonviolent, and community-centered. The world may speak in underworld myth and cyberpunk metaphor, but the community does not reward harm.
```

The homepage may reward creative work, writing, puzzle solving, privacy literacy, accessibility improvements, documentation, archiving, repair logs, mutual aid resources, community participation, moderation support, and old-web culture building.

The homepage must not promote violence, weapons, harassment, doxxing, stalking, intimidation, illegal hacking, malware, evasion, property damage, unsafe protest tactics, unsafe medical advice, exposing private data, collecting sensitive personal information, manipulative urgency, or deterministic spiritual claims.

---

## Logged-In Homepage Structure

Recommended section order:

1. Personalized Command Hero
2. Daily Arcane Signal
3. Next Best Actions
4. Mission / Quest Board
5. Event Calendar Snapshot
6. Profile World / Avatar / Dossier Updates
7. Arcane Tools Shortcuts
8. Community Activity
9. Faction Status
10. Badge and Progression Snapshot
11. Archive / Cipher / Signal Feed
12. Support / Contributor Pathways

---

## Logged-In Personalized Command Hero

### Purpose

Make the member feel returned, recognized, and oriented.

### Suggested Copy

```txt
UNDERWATCH COMMAND

Welcome back, {callsign}. Your field ledger is awake.
```

### Status Lines

```txt
Faction signal: {primaryFaction}
Current title: {displayTitle}
Badge count: {badgeCount}
Active missions: {activeMissionCount}
Unread transmissions: {unreadTransmissionCount}
Next event: {nextEventTitle}
```

### CTAs

- Continue Field Ops
- Open Dossier
- Update Avatar
- View Missions
- Read Transmissions

---

## Daily Arcane Signal

### Purpose

Give logged-in members a flavorful, repeatable reason to return.

The Daily Arcane Signal may include:

- lore fragment
- faction omen
- short reflection prompt
- safe micro-mission
- cipher hint
- archive recommendation
- event reminder
- community prompt

### Suggested Copy

```txt
The signal arrives warped, but readable.
```

### Example Signals

```txt
The Archive whispers: update one part of your dossier before the next moonless hour.
```

```txt
A Daedalus note surfaces: repair something small, document what changed, and keep the receipt of care.
```

```txt
The Oracular Circuit marks a pattern: solve one cipher or read one privacy resource today.
```

```txt
The Styx Rats left a sticker on the terminal: post something kind, useful, or beautifully strange.
```

Daily signals must remain safe, legal, nonviolent, and privacy-aware.

---

## Personalized Next Best Actions

### Purpose

Help members decide what to do next.

| Condition | Suggested Action |
|---|---|
| No avatar | Forge your first silhouette |
| No faction | Review the Five Cells |
| No callsign | Choose your callsign |
| No badges | Complete your first field action |
| Active mission exists | Continue active mission |
| No profile world | Start your profile world |
| Event soon | Review upcoming event |
| Unread transmission | Read latest transmission |
| Pending account | Check approval status |

Suggested card copy:

```txt
Next signal: {actionTitle}
The Underwatch suggests this path first.
```

---

## Mission / Quest Board

### Suggested Title

```txt
Field Ledger
```

Show active missions, recommended faction missions, safe readiness missions, community builder tasks, cipher-linked missions, and archive tasks.

Use mission framing such as:

- Field Ledger
- Underwatch Work
- Dossier Actions
- Civic Readiness
- Signal Work
- Archive Tasks
- Community Builder Tasks

Avoid combat framing.

Empty state:

```txt
No active field orders. The Underwatch waits for your next signal.
```

---

## Event Calendar Snapshot

### Suggested Title

```txt
Coming Signals
```

Show the next event, upcoming transmissions, community gatherings, Jitsi meeting link if access allows, and calendar CTA.

Suggested copy:

```txt
The next bell has been marked on the river wall.
```

Empty state:

```txt
No scheduled gatherings. The river is quiet, but not empty.
```

---

## Profile World / Avatar / Dossier Updates

### Suggested Title

```txt
Dossier and Relic Zone
```

| Card | Copy |
|---|---|
| Character Dossier | Your callsign, title, faction mark, badges, and operational history. |
| Avatar Builder | Forge your underworld silhouette with modular layers and relics. |
| Profile World | Build your old-web corner of the underworld. |
| Relic Zone | Display artifacts, banners, notes, music, and lore fragments. |
| Badge Case | Curate the marks you carry publicly. |

Empty state:

```txt
Your profile world is still a sealed chamber. Open the door and leave a trace.
```

---

## Arcane Tools Shortcuts

### Suggested Title

```txt
Arcane Tools
```

| Tool | Purpose |
|---|---|
| Avatar Builder | Create and update modular avatars. |
| Avatar Prompt Reference | Browse prompt packs for creating new assets. |
| Cipher Console | Solve safe puzzle transmissions. |
| Badge Case | Review and display earned marks. |
| Net Neighbor Builder | Create or submit old-web banners. |
| Ghost in Tech | Browse repo relics and useful technology resources. |
| State of Affairs | View public-interest signal links. |
| Signal Player | Music, playlist, and ambience layer. |
| Community Builder | Submit safe ideas, lore fragments, resources, or accessibility notes. |

Suggested copy:

```txt
Tools for identity, signal, archive, and community craft.
```

---

## Community Activity

### Suggested Title

```txt
Underwatch Activity
```

Safe activity types:

- new public forum thread
- recent approved Net Neighbor
- new lore fragment
- upcoming event
- community builder prompt
- badge unlock announcement, only if user consent allows
- new archive item
- new public resource

Privacy rule: do not expose private information, sensitive activity, or anything that would create pressure to participate.

Suggested copy:

```txt
Signals from the commons. Nothing here requires secrets.
```

---

## Faction Status

### Suggested Title

```txt
Faction Signal
```

If the user has a primary faction, show faction name, faction title, reputation or standing if available, faction missions, faction badge progress, and faction lore link.

If the user has no faction:

```txt
No primary cell selected. The five gates remain open.
```

CTA:

```txt
Review the Five Cells
```

---

## Badge and Progression Snapshot

### Suggested Title

```txt
Marks Earned
```

Show featured badge, recent badge, badge count, next available badge hint, and category progress.

Badge categories:

- Character
- Factions
- Missions
- Ciphers
- Community
- Archive
- Forge
- Events
- Moderation

Empty state:

```txt
No marks yet. Every first signal leaves a scar of light.
```

---

## Archive / Cipher / Signal Feed

| Card | Copy |
|---|---|
| Archive | The Archive remembers what the surface buries. |
| Ciphers | Crack Oracular transmissions and unlock Dead Index fragments. |
| Ghost in Tech | Repo relics, open-source tools, privacy projects, and useful code recovered from the surface web. |
| State of Affairs | Public-interest signals, civic alerts, surveillance news, and digital-rights dispatches. |
| Transmissions | Announcements, lore drops, and Underwatch dispatches. |

---

## Support / Contributor Pathways

### Suggested Title

```txt
Keep the Watch Burning
```

Suggested paths:

- volunteer board
- contributor calls
- accessibility notes
- avatar asset ideas
- prompt improvements
- lore fragments
- bug reports
- public-interest resources
- support/donation placeholder if available

Suggested copy:

```txt
The Underwatch survives because people keep adding light to the tunnel.
```

---

## Logged-Out Module Reference

| Module | Required Access | Purpose | CTA |
|---|---|---|---|
| Gate Terminal | public | Establish mood and CTA | Request Access |
| What Is Hades Watch? | public | Explain the project | Learn More |
| Invitation Gateway | public | Onboard / sign in | Request Access |
| Faction Preview | public | Identity teaser | View Factions |
| MMO Systems Preview | public | Explain gameplay | Explore Systems |
| Archive Preview | public | Surface lore | Read Archive |
| Ciphers Preview | public | Puzzle teaser | Try Public Cipher |
| Community Promise | public | Safety and values | Read Standards |
| Footer Links | public | Navigation | Multiple |

---

## Logged-In Module Reference

| Module | Required Access | Purpose | CTA |
|---|---|---|---|
| Command Hero | logged-in | Orient user | Continue Field Ops |
| Daily Arcane Signal | logged-in | Daily engagement | Follow Signal |
| Next Best Actions | logged-in | Personal guidance | Start Action |
| Field Ledger | logged-in | Missions | View Missions |
| Coming Signals | logged-in | Events | View Calendar |
| Dossier and Relic Zone | logged-in | Identity systems | Open Dossier |
| Arcane Tools | logged-in | Shortcuts | Open Tool |
| Underwatch Activity | approved-user | Community signal | Visit Community |
| Faction Signal | logged-in | Faction status | View Faction |
| Marks Earned | logged-in | Badges | View Badge Case |
| Archive / Ciphers / Signals | logged-in | Lore and puzzles | Open Archive |
| Contributor Pathways | approved-user | Help build | View Board |

---

## State-Specific Homepage Variants

### Anonymous Visitor

Primary message:

```txt
You have reached the outer gate.
```

Primary CTA:

```txt
Request Access
```

Secondary CTA:

```txt
Sign In
```

### Pending User

Primary message:

```txt
Your signal is pending approval.
```

Suggested copy:

```txt
The gate has your mark. While the Underwatch verifies the signal, you may review public lore and prepare your callsign.
```

Primary CTA:

```txt
Check Approval Status
```

### Approved User

Primary message:

```txt
Welcome back, {callsign}.
```

Primary CTA:

```txt
Enter Underwatch Command
```

### Admin / Moderator

Add staff shortcuts without replacing the player dashboard.

Suggested staff panel title:

```txt
Steward Console
```

Suggested shortcuts:

- moderation queue
- reports
- pending users
- events admin
- transmissions admin
- faction requests

### Owner / Archivist

Add Archivist-level signals subtly.

Suggested title:

```txt
Archivist Command Layer
```

Suggested shortcuts:

- owner command
- Chthonic command
- invite management
- faction oversight
- system health
- lore seeding references

---

## Accessibility and Readability Requirements

The homepage must be dramatic but usable.

Requirements:

- strong heading hierarchy
- readable contrast
- mobile-first layout
- keyboard-accessible CTAs
- reduced-motion-safe animations
- avoid text hidden only in images
- avoid mystery-only labels without explanations
- provide clear route labels under lore labels
- do not rely on color alone to convey state
- keep card copy short
- avoid overwhelming first-time visitors

Suggested pattern:

```txt
Lore Label
Plain-language explanation
CTA
```

Example:

```txt
The Dead Index
Your archive of unlocked lore fragments, completed ciphers, and recovered transmissions.
Open Archive
```

---

## Privacy and Safety Requirements

The homepage must be privacy-aware by default.

Do not display:

- private user data
- private addresses
- email addresses
- sensitive verification information
- private chat contents
- private mission proof packets
- hidden moderation data
- other users’ private activity
- sensitive account status details to public visitors

For public homepage:

- show only public lore and public-safe summaries
- do not reveal invite mechanics that could be abused
- do not expose internal admin routes
- do not show private community activity

For logged-in homepage:

- show only the current user’s private progression
- show community activity only if public, moderated, or approved
- ensure any chat previews respect retention and privacy model
- use clear warnings for temporary chat

Chat warning copy:

```txt
HTTPS-protected temporary chat. No secrets. No archives.
```

Long warning:

```txt
Messages are not meant for long-term storage. Do not post secrets, passwords, private addresses, medical records, private keys, recovery codes, or anything you need preserved.
```

---

## Suggested UI Copy Library

### Global

```txt
What the surface buries, the underworld remembers.
```

```txt
No ghost goes uncounted. No god goes unwatched.
```

```txt
The Underwatch is listening.
```

```txt
Signal restored.
```

```txt
The river remembers your mark.
```

### Logged-Out Hero

```txt
You have reached the outer gate.
```

```txt
An invite-only myth-tech web MMO about memory, ciphers, factions, care, privacy, repair, and hard-won sunlight after collapse.
```

### Logged-In Hero

```txt
Welcome back, {callsign}. Your field ledger is awake.
```

```txt
The Dead Index has new echoes.
```

```txt
Your signals, missions, relics, and field ledger converge here.
```

### Empty States

```txt
No active field orders. The Underwatch waits for your next signal.
```

```txt
No scheduled gatherings. The river is quiet, but not empty.
```

```txt
Your profile world is still a sealed chamber. Open the door and leave a trace.
```

```txt
No marks yet. Every first signal leaves a scar of light.
```

```txt
No primary cell selected. The five gates remain open.
```

### Locked / Pending States

```txt
This chamber opens after approval.
```

```txt
Your signal is pending verification.
```

```txt
The gate has your mark. Wait for the river to answer.
```

### Success States

```txt
Badge unlocked: {badgeName}.
```

```txt
Mission logged.
```

```txt
Signal archived.
```

```txt
Dossier updated.
```

```txt
Avatar saved.
```

---

## Suggested Visual Direction

The homepage should visually combine:

- terminal panels
- gothic borders
- soft neon underworld accents
- old-web badge/banner motifs
- faction color hints
- dossier cards
- command-board grids
- event-terminal strips
- signal/noise texture used sparingly
- readable typography
- mobile-friendly stacked cards

Logged-out pages should feel like a gate.

Logged-in pages should feel like a living dashboard.

Avoid excessive animation, unreadable terminal text, tiny low-contrast copy, cluttered game launcher tiles, corporate product-card polish, and decorative mystery elements that hide navigation.

---

## Suggested Homepage Routes and Links

| Destination | Route Suggestion |
|---|---|
| Sign In | `/login` |
| Register / Request Access | `/register` or `/request-access` |
| Pending Approval | `/pending-approval` |
| Dashboard | `/dashboard` |
| Profile / Dossier | `/profile` |
| MMO Hub / Field Ops | `/mmo` |
| Factions | `/mmo/factions` |
| Missions | `/mmo/missions` |
| Ciphers | `/ciphers` |
| Archive | `/archive` |
| Events | `/events` |
| Transmissions | `/dashboard/transmissions` |
| Avatar Builder | `/mmo/avatar` or final project route |
| Community | `/community` |
| Forums | `/community/forums` |
| Net Neighbors | `/community/net-neighbors` |
| Ghost in Tech | `/ghost-in-tech` |
| State of Affairs | `/state-of-affairs` |
| Arcane Tools | `/tools` |
| Admin | `/admin` |
| Moderation | `/moderation` |

Routes should be adjusted to match the actual project structure during implementation.

---

## Homepage Metadata Reference

```yaml
homepage:
  route: "/"
  logged_out_experience: "public_gateway"
  logged_in_experience: "underwatch_command"
  primary_public_cta: "Request Access"
  primary_member_cta: "Continue Field Ops"
  public_access: true
  personalized_when_authenticated: true
  privacy_level: "mixed-public-and-user-private"
  moderation_required: false
  mvp_priority: "phase-1"
```

```yaml
logged_out_gate_terminal:
  route: "/"
  title: "HADES WATCH"
  short_description: "Public landing page and invitation gateway."
  required_access: "public"
  cta: "Request Access"
  privacy_level: "public"
  mvp_priority: "phase-1"
```

```yaml
logged_in_command_dashboard:
  route: "/"
  title: "UNDERWATCH COMMAND"
  short_description: "Personalized MMO command dashboard for returning members."
  required_access: "logged-in"
  cta: "Continue Field Ops"
  privacy_level: "user-private"
  mvp_priority: "phase-1"
```

```yaml
daily_arcane_signal:
  route: "/"
  title: "Daily Arcane Signal"
  short_description: "Rotating safe daily prompt, lore fragment, hint, or next action."
  required_access: "logged-in"
  privacy_level: "user-private"
  mvp_priority: "phase-2"
```

```yaml
field_ledger:
  route: "/mmo/missions"
  title: "Field Ledger"
  short_description: "Active and recommended missions."
  required_access: "logged-in"
  privacy_level: "user-private"
  mvp_priority: "phase-1"
```

```yaml
arcane_tools:
  route: "/tools"
  title: "Arcane Tools"
  short_description: "Shortcuts to avatar, ciphers, archive, forge, and community tools."
  required_access: "logged-in"
  privacy_level: "mixed"
  mvp_priority: "phase-2"
```

---

## Roadmap Phases

### Phase 1: State-Aware Homepage MVP

Include:

- homepage detects logged-out vs logged-in state
- logged-out public gate page
- logged-in command dashboard shell
- clear primary CTAs
- links to existing routes
- faction preview
- mission / archive / cipher cards
- pending-user messaging
- mobile-friendly layout
- safety and privacy copy

### Phase 2: Personalized Command Layer

Include:

- personalized callsign greeting
- faction status
- badge snapshot
- active mission count
- unread transmission count
- next event preview
- profile/avatar next action prompts
- daily arcane signal MVP

### Phase 3: Community and Arcane Tools Layer

Include:

- community activity snapshot
- Arcane Tools shortcuts
- Net Neighbors preview
- forum/conversation thread preview
- contributor pathway cards
- Avatar Forge prompt/reference links
- support/donation placeholder if desired

### Phase 4: Rich MMO Dashboard

Include:

- smarter next-best-action system
- rotating faction-specific daily signals
- seasonal transmissions
- lore unlock previews
- profile world/relic zone previews
- event attendance hooks
- badge unlock announcements
- safe activity feed
- deeper member customization

---

## Acceptance Criteria

The redesigned homepage is successful when:

- logged-out visitors immediately understand what Hades Watch is
- logged-out visitors have clear next actions
- logged-in members see personalized dashboard content
- pending users receive clear approval-state guidance
- the homepage feels like Hades Watch, not generic SaaS
- the page remains readable and accessible on mobile
- lore labels are paired with plain-language explanations
- no private information leaks into public state
- no unsafe actions are promoted
- missions and community features remain nonviolent and privacy-aware
- faction, avatar, archive, cipher, event, and tool systems are discoverable
- the page can grow into a deeper MMO command hub over time

---

## Final Canon Notes

The Hades Watch homepage is not just a landing page. It is the gate, the mirror, and the command line.

For strangers, it should whisper:

```txt
You found the gate.
```

For members, it should answer:

```txt
Your signal survived the dark.
```

The page should always remember the central promise:

```txt
What the surface buries, the underworld remembers.
```
