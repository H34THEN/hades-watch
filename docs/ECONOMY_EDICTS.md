# Edicts — Hades Watch In-World Currency

Edicts are the broad fictional in-world currency denomination for Hades Watch MMO systems. They have **no cash value**, no cash-out, and no real-money purchase loop.

## Denominations

- **Silver Edicts** — canonical integer stored in `UserWallet.silverEdicts`
- **Gold Edicts** — display-only derived value

Conversion: **100 Silver Edicts = 1 Gold Edict**

```ts
goldEdicts = Math.floor(silverEdicts / 100)
remainingSilverEdicts = silverEdicts % 100
```

## Default Starting Balance

New wallets receive **10,000 Silver Edicts** (display: 100 Gold Edicts).

## Code

- `src/lib/economy/edicts.ts` — format/split/parse helpers
- `src/lib/economy/wallet.ts` — `ensureUserWallet`, `applyEdictDeltaTransactional`, `adminApplyEdictDelta`
- `src/components/economy/EdictBalance.tsx` — UI display

## Admin Grants

Admins may grant or revoke Edicts via `/admin/rewards` with grant type `edicts`. Amounts accept:

- Plain silver: `500`
- Gold suffix: `10g`
- Silver suffix: `250s`

All admin Edict changes are logged in `AdminRewardGrantAudit`.

## UI Copy

Use: fictional Edicts, in-world currency, Silver Edicts, Gold Edicts.

Avoid: money, cash out, real value, gambling language.
