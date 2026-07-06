# SIGILVEIN Rewards

Unlockable rune themes use the generic Hades Watch unlock infrastructure.

## Models

- `UnlockableReward` — catalog of grantable unlocks
- `UserUnlock` — per-user grants with `revokedAt` soft revoke

## k0r3_v31ns grant

```txt
unlockType: rune_theme
unlockKey: sigilvein.theme.k0r3-v31ns
```

Seed: `npm run db:seed:rewards`

## Admin grant

Use `/admin/rewards/grant`:

- Grant type: `rune_theme`
- Reward slug: `sigilvein.theme.k0r3-v31ns`
- Reason: mission / volunteer / manual recognition (from predefined list)

Also wired through existing `adminGrantReward` in `src/lib/rewards/grants.ts`.

## Mission / quest scaffold

Future systems call:

```ts
grantRewardToUser({
  userId,
  unlockType: "rune_theme",
  unlockKey: "sigilvein.theme.k0r3-v31ns",
  sourceType: "mission",
  sourceId: missionId,
  grantedById: adminUserId,
  reason: "Completed volunteer dispatch",
});
```

Helpers: `src/lib/rewards/unlocks.ts`

## Privacy

- User-scoped; not public by default
- Only Owner/Admin can grant
- Users cannot self-grant
- Private award reasons visible only to the user when stored on their unlock row

## Revocation

Authorized admin revoke sets `revokedAt`. Theme selection falls back to EVA; reading content remains accessible.
