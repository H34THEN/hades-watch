# K0R34D3R — Production deployment check

**Tool:** K0R34D3R  
**Canonical route:** `/arcane-tools/k0r34d3r`  
**Migration:** `20260712160000_k0r34d3r`  
**Introduced in commit:** `72bbbff`

## Pre-deploy checklist

- [ ] SSH to VPS using **Hostinger public IP** (not `hadeswatch.com` — that resolves to Cloudflare)
- [ ] VPS repo pulled from GitHub (`git pull` in `/opt/hades-watch-next`)
- [ ] Commit `72bbbff` or newer present (`git log --oneline -5`)
- [ ] Private upload directory created and owned by service user
- [ ] `K0R34D3R_UPLOAD_DIR` set in `/opt/hades-watch-next/.env`
- [ ] `npm ci --include=dev` succeeds
- [ ] `npm run db:deploy` applies `20260712160000_k0r34d3r`
- [ ] `npm run db:generate` succeeds
- [ ] `npm run lint` passes (known pre-existing warnings elsewhere OK)
- [ ] `npm run build` succeeds; route `/arcane-tools/k0r34d3r` in build output
- [ ] Service restarted: `sudo systemctl restart hades-watch-next`
- [ ] Health (on VPS): `curl -s http://127.0.0.1:3000/api/health`

## One-shot deploy (on VPS)

Replace `<app-user>` with the systemd `User=` from `systemctl cat hades-watch-next` (typically `hadeswatch`).

```bash
cd /opt/hades-watch-next
git status
git pull
git log --oneline -3   # expect 72bbbff or newer

# Upload storage (once, or after path change)
sudo mkdir -p /var/lib/hades-watch/k0r34d3r
sudo chown <app-user>:<app-user> /var/lib/hades-watch/k0r34d3r
sudo chmod 750 /var/lib/hades-watch/k0r34d3r
ls -ld /var/lib/hades-watch/k0r34d3r

# Add to /opt/hades-watch-next/.env if missing:
# K0R34D3R_UPLOAD_DIR=/var/lib/hades-watch/k0r34d3r

npm ci --include=dev
npm run db:generate
npm run db:deploy
npx prisma migrate status
npm run lint
npm run build

sudo systemctl restart hades-watch-next
systemctl status hades-watch-next --no-pager
curl -s http://127.0.0.1:3000/api/health
```

## Prisma model

- `K0R34D3RReadingItem` — private saved shelf (max 5 active items per user, soft delete)

## Environment

| Variable | Production value |
|----------|------------------|
| `K0R34D3R_UPLOAD_DIR` | `/var/lib/hades-watch/k0r34d3r` |

Loaded via `EnvironmentFile=/opt/hades-watch-next/.env` in `hades-watch-next.service`. Restart service after `.env` edits.

Dev fallback (not production): `./storage/uploads/k0r34d3r`

## Routes to verify (production)

| Route | Expected |
|-------|----------|
| `/arcane-tools/k0r34d3r` | Approved-user tool page (or login redirect) |
| `/arcane-tools` | Hub lists K0R34D3R card |

## UI registration

- `src/lib/arcane-tools/registry.ts` — `id: k0r34d3r`, navOrder 65
- Hub + nav via `getArcaneToolsForHub()` / `getArcaneToolsForNav()`

## Post-deploy smoke (on VPS — bypasses Cloudflare bot challenge)

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/arcane-tools/k0r34d3r
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/arcane-tools
curl -s http://127.0.0.1:3000/api/health
```

Expect **307** or **200** for tool routes (auth redirect or session), not **404** or **500**.

Public HTTPS checks from outside may return **403** (Cloudflare challenge) — use browser or VPS localhost.

## Authenticated browser QA

Sign in as an **approved** operative, then open:

https://hadeswatch.com/arcane-tools/k0r34d3r

### Paste reader

- Paste paragraph → word/char counts update
- Load Signal → play / pause / restart / step / WPM / chunk / punctuation pause
- Low-stim + high-contrast toggles
- Clear chamber

### Saved shelf

- Save pasted item → appears on shelf
- Open, rename, resume progress (reload page), delete
- Save 5 items → 6th blocked with: *The reader shelf holds 5 saved signals. Delete one to save another.*
- Delete one → new save succeeds

### PDF / EPUB / article

- Small valid PDF: extract → preview → load → save → reopen → delete
- Small valid EPUB: same flow
- Public article URL: extract or manual paste fallback
- Unsafe URLs rejected (`localhost`, `127.0.0.1`, `file://`, private IPs)

### Storage (on VPS after save)

```bash
sudo find /var/lib/hades-watch/k0r34d3r -maxdepth 2 -type f | head
```

Files appear only after save; not web-public.

### Logs (privacy)

```bash
sudo journalctl -u hades-watch-next -n 200 --no-pager
```

Confirm no pasted text, PDF/EPUB body, or article content in logs.

### Cross-user isolation (optional)

User B must not open/rename/delete User A shelf items.

## Privacy

- Unsaved paste stays client-side
- Saved items scoped by `userId`
- No external AI / analytics on user text
- Uploads private under `K0R34D3R_UPLOAD_DIR`

## Known limitations

- No OCR for scanned PDFs
- Article extractor: single URL only, no paywall bypass
- Max 5 saved signals enforced server-side

## Deployment status

| Date | Commit | Notes |
|------|--------|-------|
| 2026-07-12 | `72bbbff` | Code pushed; **production deploy pending operator SSH** from this environment |

## Related docs

- `docs/arcane-tools/K0R34D3R_WEB_TOOL.md`
- `docs/arcane-tools/K0R34D3R_IMPLEMENTATION.md`
- `docs/arcane-tools/K0R34D3R_FILE_AND_LINK_SUPPORT.md`
- `docs/VPS_RUNBOOK.md`
