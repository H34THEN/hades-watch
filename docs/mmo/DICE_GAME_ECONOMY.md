# Dice Game Economy

All dice rewards use **Edicts** (Silver/Gold). See [ECONOMY_EDICTS.md](../ECONOMY_EDICTS.md).

## Stakes (Fates & Cerberus)

- Minimum: 100 Silver Edicts (1 Gold)
- Maximum: 1000 Silver Edicts (10 Gold)
- Presets: 100, 300, 500, 1000 Silver

## Payouts (MVP)

### Fates

| Outcome | Edict delta |
|---------|-------------|
| Normal win | +stake |
| Normal loss | -stake |
| Thread Knot / Measured Mercy | 0 |
| Triple / Golden Measure win | +2× stake (capped by daily cap) |

### Cerberus

| Gates passed | Edict delta |
|--------------|-------------|
| 3/3 | +2× stake |
| 2/3 | +stake |
| 1/3 | -half stake |
| 0/3 | -stake |

Bargain (tie on a head) counts as neutral for that head.

### Daily Thread

- Participation: +25 Silver Edicts
- Success bonus: +75 Silver Edicts
- No stake, no missed-day punishment

## Wallet Rules

- Balances never go negative
- All rewarded play validates balance server-side
- Wallet updates are transactional with ledger entries
