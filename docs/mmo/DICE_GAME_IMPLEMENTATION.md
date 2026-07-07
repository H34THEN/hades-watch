# Dice Against the Fates — Implementation

Tagline: **Roll against the thread. Keep what fate forgets.**

Fictional in-world dice mini-game. No real money, no cash-out, no crypto/NFTs.

## Routes

| Route | Purpose |
|-------|---------|
| `/mmo/dice` | Main Thread Table hub |
| `/mmo/dice/fates` | The Threefold Throw vs The Fates |
| `/mmo/dice/cerberus` | Cerberus at the Gate |
| `/mmo/dice/practice` | No-stakes tutorial |
| `/mmo/dice/daily` | Daily Thread (1/day) |
| `/mmo/dice/ledger` | Private dice history |
| `/mmo/dice/rewards` | Badges, loot, Edict wallet |
| `/mmo/dice/rules` | Rules and safety copy |
| `/mmo/dice/charon` | Scaffold — coming soon |
| `/mmo/dice/high-omen` | Scaffold — coming soon |

## Server Authority

Rewarded modes use server actions in `src/lib/actions/dice-games.ts`. Clients never submit dice values for rewarded play.

- `rollFatesAction`
- `rollCerberusAction`
- `rollDailyThreadAction`
- `completePracticeAction` (one-time tutorial badge only)

Resolvers:

- `src/lib/mmo/dice/resolve-fates.ts`
- `src/lib/mmo/dice/resolve-cerberus.ts`

## Data Models

- `UserWallet` — `silverEdicts`, tokens (`fateThreads`, `gateTokens`, etc.)
- `DiceGameSession` — ledger with idempotency key
- `DiceDailyLimit` — per user/date/mode caps

## Daily Limits (MVP)

| Mode | Limit |
|------|-------|
| Practice | Unlimited, no repeatable rewards |
| Daily Thread | 1 rewarded/day |
| Fates | 10 rewarded plays/day |
| Cerberus | 10 rewarded plays/day |

Economy caps: 5000 Silver Edicts won/lost per day (combined).

## Seed

```bash
npm run db:seed:dice
```

Seeds 18 dice badges (`dice-*` slugs) and 10 dice loot relics.

## Integrations

- MMO hub module: `dice-against-the-fates`
- Homepage module: `diceTable` — Today at the Thread Table
- Profile dossier: Edict balance panel (private, own profile)
- Admin rewards: grant type `edicts`

See also: `DICE_GAME_ECONOMY.md`, `DICE_REWARDS_AND_BADGES.md`, `DICE_GAME_SAFETY.md`, `../ECONOMY_EDICTS.md`.
