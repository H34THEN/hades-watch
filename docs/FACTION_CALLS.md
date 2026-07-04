# Weekly Faction Calls

Faction-specific weekly prompts for safe contribution, accessibility, lore, and repair.

## Route

- `/mmo/faction-calls`
- `/mmo/factions/[slug]/calls` — faction-filtered view

## Models

Same as Daily Signals: `MmoPlayablePrompt` with `functionSlug: weekly-faction-calls` and optional `factionSlug`.

## Seed

```bash
npm run db:seed:weekly-faction-calls
```

18 calls seeded (3 per faction): Asclepian Veil, Oracular Circuit, Myrmidon Grinders, Daedalus Foundry, Styx Rats, Chthonic Uprising.

## Completion behavior

- Submissions require operative approval (`isApprovedUser`)
- All faction calls are **review-required**
- On submit: `PENDING` submission, private Field Log, `PENDING_REVIEW` reward grants where mapped
- On Archivist approve: public Field Log, reputation, reward grant pipeline

## Rewards

Badge progress per faction (review-required):

- Asclepian → `veil-call-scribe`
- Oracular → `relay-call-listener`
- Myrmidon → `gate-call-runner`
- Daedalus → `foundry-call-hand`
- Styx Rats → `rat-call-regular`
- Chthonic → `chthonic-signal-witness` (Owner/Admin controlled recognition)

Avatar unlock hooks on select quiet calls (see `EXPANDED_PLAY_REWARD_MAPPINGS`).

## Archivist

Feed category **Faction Calls**. Quick actions: approve, reject, request revision, open source page.

## Safety

Nonviolent, non-targeting, privacy-aware. Oracular content remains fictional puzzle / privacy literacy only.
