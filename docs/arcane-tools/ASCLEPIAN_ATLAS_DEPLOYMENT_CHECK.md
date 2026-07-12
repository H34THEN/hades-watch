# Asclepian Atlas — Deployment check

**Tool:** ASCLEPIAN ATLAS  
**Canonical route:** `/arcane-tools/asclepian-atlas`  
**Migration:** `20260711140000_asclepian_atlas`

## Pre-deploy checklist

- [ ] VPS repo pulled from GitHub (`git pull` in `/opt/hades-watch-next`)
- [ ] Failed migration `20260629220000_expanded_mmo_play_functions` resolved if still blocked
- [ ] `npm run db:deploy` applies `20260711140000_asclepian_atlas`
- [ ] `npm run db:generate` succeeds
- [ ] `npm run build` succeeds
- [ ] Service restarted: `sudo systemctl restart hades-watch-next`
- [ ] Health: `curl -s https://hadeswatch.com/api/health`

## Prisma models

- `AsclepianAtlasEntry`
- `AsclepianAtlasSettings`
- `AsclepianAtlasExport`

## Routes to verify (production)

| Route | Expected |
|-------|----------|
| `/arcane-tools/asclepian-atlas` | Landing dashboard |
| `/arcane-tools/asclepian-atlas/new` | New check-in |
| `/arcane-tools/asclepian-atlas/history` | Private history |
| `/arcane-tools/asclepian-atlas/patterns` | Cautious pattern review |
| `/arcane-tools/asclepian-atlas/settings` | User settings |
| `/arcane-tools/asclepian-atlas/entry/[entryId]` | Private entry detail |

## UI registration

- **Arcane Tools hub** (`/arcane-tools`) — card via `src/lib/arcane-tools/registry.ts`
- **Top nav dropdown** — all active tools via `getArcaneToolsForNav()` in same registry
- **Homepage module** — `asclepianAtlas` module + quick links

## Privacy

- All server actions require auth and scope by `userId`
- Entries are private; not shown on public profile
- No automatic CIRCE sync (opt-in scaffold only)
- Safety copy in `AsclepianSafetyNotice` component

## Safety copy (required)

> ASCLEPIAN ATLAS is a private body check-in and self-tracking tool. It does not diagnose, treat, or replace medical care.

See `docs/arcane-tools/ASCLEPIAN_ATLAS_SAFETY.md`.

## Seed scripts

None required for Asclepian Atlas.

## Known TODOs

- Replace SVG body placeholders with final art assets when ready
- CIRCE Echo remains opt-in scaffold only (`circeEchoEnabled` setting)

## Post-deploy smoke test

```bash
curl -I https://hadeswatch.com/arcane-tools/asclepian-atlas
curl -I https://hadeswatch.com/arcane-tools/asclepian-atlas/new
curl -I https://hadeswatch.com/arcane-tools/asclepian-atlas/history
```

Authenticated browser test: create a private check-in, confirm it appears in history and not on public profile.
