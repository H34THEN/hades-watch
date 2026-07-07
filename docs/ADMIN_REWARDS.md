# Admin Rewards (Unlockables)

See also:

- [ADMIN_REWARD_CONSOLE.md](ADMIN_REWARD_CONSOLE.md) — routes and grant workflow
- [docs/arcane-tools/SIGILVEIN_REWARDS.md](arcane-tools/SIGILVEIN_REWARDS.md) — SIGILVEIN rune theme unlocks

## SIGILVEIN rune theme grant

At `/admin/rewards/grant`:

1. Grant type: `rune_theme`
2. Reward slug: `sigilvein.theme.k0r3-v31ns`
3. Reason + optional admin note

Requires Owner/Admin clearance. Writes `UserUnlock` + `AdminRewardGrantAudit`.

Seed reward catalog: `npm run db:seed:rewards`

## Edicts grant (Dice Against the Fates)

At `/admin/rewards/grant`:

1. Grant type: `edicts`
2. Amount: Silver Edicts (`500`), Gold (`10g`), or silver suffix (`250s`)
3. Reason + optional admin note

Adjusts `UserWallet.silverEdicts` via `adminApplyEdictDelta`. Logged in `AdminRewardGrantAudit`.

Dice badges/loot: use grant types `badge` or `loot` with `dice-*` badge slugs or dice loot slugs. Seed: `npm run db:seed:dice`.
