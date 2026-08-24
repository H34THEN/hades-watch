# Xenobiology Browser QA (Phase W3)

Reusable Chromium Playwright harness for the private workshop → publication → public Compendium lifecycle.

## Purpose

Close the W1/W2 gap: actually drive the website in a browser against disposable scientific fixtures. This is test infrastructure, not a product expansion.

## Safety guarantees

The harness **fails closed** unless all of the following are true:

- `XENOBIOLOGY_E2E=1`
- `NODE_ENV` is not `production`
- `XENOBIOLOGY_E2E_DATABASE_URL` points at a **local loopback** Postgres database whose name contains `e2e` or `test`
- The database name is **not** `hadeswatch_db`, `hadeswatch_next`, or other production names
- `PLAYWRIGHT_BASE_URL` is loopback (default `http://localhost:4173`)
- The target is never `hadeswatch.com`

If `XENOBIOLOGY_E2E_DATABASE_URL` is unset, `npm run test:xenobiology:e2e` may create **localhost** database `hadeswatch_xeno_e2e` only when `XENOBIOLOGY_E2E_CREATE_LOCAL_DB=1` (default in the runner when the E2E URL is missing). It reuses local `.env` credentials solely to `CREATE DATABASE` / migrate that isolated database.

## How to run

Canonical command:

```bash
npm run test:xenobiology:e2e
```

This verifies the environment, prepares the isolated DB, seeds fixtures, starts Next on port 4173 against that DB, runs Chromium tests, then deletes disposable fixture rows.

Headed / UI:

```bash
npm run test:xenobiology:e2e:headed
npm run test:xenobiology:e2e:ui
```

Keep fixtures after a failure:

```bash
XENOBIOLOGY_E2E_KEEP=1 npm run test:xenobiology:e2e
```

Manual seed / cleanup:

```bash
npm run test:xenobiology:e2e:seed
npm run test:xenobiology:e2e:cleanup
```

## Authentication

Tests log in through `/login` with disposable `isTestAccount` users. Passwords are random per run and written only to gitignored `e2e/.auth/xenobiology-fixtures.json`. No production credentials are stored.

The Next test server is started with `RATE_LIMIT_ENABLED=false` so login/naming bursts do not flake.

## Fixture users

| Role | Display name | Purpose |
|------|----------------|---------|
| Owner | Test Xenobiologist | Ordinary approved operative; workshop + naming |
| Observer | Archive Observer | Second user; no owner controls |
| Moderator | E2E Naming Moderator | Seed-only naming moderation (not the primary browser actor) |

## Fixture states

Unsealed private, sealed unpublished, publishable sealed, public unnamed, pending naming, canonical named (with history), minimal dossier, rich dossier, withdrawn publication, privacy sentinel, rejected proposal, withdrawn proposal.

Email prefix: `xeno-e2e-` / `@operative.hadeswatch.local`.

## Artifacts

- traces / screenshots / video: `test-results/` (gitignored, retain-on-failure)
- HTML report: `playwright-report/`
- fixture manifest: `e2e/.auth/xenobiology-fixtures.json`

## Viewport coverage

Responsive specs render:

- 1440×900
- 1024×768
- 768×1024
- 390×844

## Suites

1. Workshop lifecycle (create → save → edit → seal → publication cancel/publish → anonymous dossier)
2. Public dossiers (named / unnamed / minimal / rich)
3. Privacy sentinel + forbidden categories in DOM/text
4. Owner vs second user vs anonymous; direct private-route denial
5. Withdrawal (listings + public specimen 404)
6. Search (name, fingerprint prefix, no-results) and naming filters
7. Naming claims (accepted, pending, rejected with claimant category, withdrawn)
8. Responsive overflow checks at four viewports
9. Landmark / labelled search / login field accessibility
10. Workshop UX repair (CommandButton names, single-root CTAs, identity labels, FieldControl console silence)

## Workshop UX repair (W3.5)

### CommandButton accessible names

`CommandButton` still shows a decorative `>` (or custom `prefix`) visually. The prefix span is `aria-hidden="true"`, so accessible names resolve to the action text only (e.g. `FAUNA`, `Authenticate`, `Start synthesis`).

### Link / button composition

Navigation CTAs use `CommandButton href="…"` which renders a single Next.js `<Link>` with shared button visual classes — one interactive root with real link semantics (modifier-click / open-in-new-tab preserved). Nested `<a><button>` was removed from Xenobiology / Compendium workshop surfaces. Site-wide non-Xenobiology `Link`+`CommandButton` nesting (for example site header Login) may still exist outside this phase’s migration scope.

### Identity FieldControl

Identity and workshop title fields use native labelled `<input>` controls (not Base UI `Field.Control`) with remount keys when server identity state changes, eliminating the “uncontrolled FieldControl defaultValue” console warning during seal/save. Hints use `aria-describedby`.

## Production-like browser QA (W3.5B)

Topology:

1. Fail-closed safety + isolated `hadeswatch_xeno_e2e`
2. Disposable fixture seed (orchestrator remains non-production)
3. `npm run build` with `NODE_ENV=production` (never inherit an orchestrator `NODE_ENV=development`) and with `AUTH_URL`, **`NEXTAUTH_URL`**, and `NEXT_PUBLIC_APP_URL` forced to the E2E Playwright base (`http://localhost:4173`). The safety helper never inherits a developer `.env` `AUTH_URL` on `:3000` for the E2E server — that mismatch previously caused CSP `connect-src 'self'` failures and logout `ERR_CONNECTION_REFUSED` under production serving.
4. Playwright starts the **standalone** server (`node .next/standalone/server.js`, `NODE_ENV=production`, `PORT=4173`) — same topology as systemd production, not `next start`
5. Full Chromium suite + production-hardening specs
6. Fixture cleanup

Skip-build reuse is allowed only after a marked E2E production build for the same base URL (`.next/xenobiology-e2e-production.marker`).

Canonical command:

```bash
npm run test:xenobiology:e2e:production
```

Reuse an existing `.next` build for a second stability pass:

```bash
npm run test:xenobiology:e2e:production:skip-build
```

Production-hardening coverage includes hard refresh / direct URL entry, browser history around publication cancel, multi-tab stale coherence, anonymous public dossier refresh, console FieldControl silence, and the four-viewport critical-surface matrix.

Console / network policy: unexpected Xenobiology/framework console errors fail the hardening specs. Expected noise is filtered — resource 404s from deliberately denied routes, `ResizeObserver` loops, Auth.js `ClientFetchError` during navigation teardown, and Next “destination stream closed early” digests. Server `UniqueConstraint` races on first wallet create were hardened in `ensureUserWallet` and E2E fixtures now seed wallets.

Safety note: fixture writes still refuse `NODE_ENV=production` in the orchestrator process. Only the Next.js child server runs production mode, still pointed at the isolated E2E database — never production hosts or `hadeswatch_db`. The build child forces `NODE_ENV=production` so an orchestrator shell left in development mode cannot poison `next build`.

## W3.6 release-candidate integration

Release-candidate branch:

```text
release/xenobiology-w3.6-integration
```

Based on primary `master` with a `--no-ff` merge of `feature/xenobiology-production-browser-qa` (includes W3.5 + W3.5B lineage).

Wallet concurrency regression (cross-cutting `ensureUserWallet` from W3.5B):

```bash
npm run test:economy:wallet
```

Runs against the isolated E2E database only. Asserts concurrent creates converge on one wallet, balances are not reset, and non-uniqueness errors are not swallowed.

`AGENTS.md` retains the Next.js-generated agent-rules block (tool rewrites it on `next dev`); disposition for W3.6 is **retain**.

## CI

No GitHub Actions workflow exists in this repository. **Local E2E is ready; CI E2E is deferred** until an isolated CI Postgres + Playwright browser install job is added.

## Known limitations / product gaps (not bugs)

- Public dossiers do not persist per-specimen science-ledger scores (W2 contract).
- Public EID0LON assistance is not a stored public field.
- Related archive is category/discoverer only — no ecological graph.
- Playwright Chromium only (not Firefox/WebKit).
- Host OS may use Playwright's Ubuntu fallback Chromium build.
- App-wide nested `Link`+`CommandButton` outside Xenobiology remains deferred.

## Operator checklist

1. Workshop hub hierarchy
2. Forge / synthesis
3. Private save
4. Reopen + edit
5. Dossier + advanced disclosure
6. Seal identity
7. Publication review
8. Cancel → still private
9. Publish → View in Compendium
10. Named / unnamed / minimal / rich dossiers
11. Owner vs other-user vs anonymous
12. Search + naming filters
13. Naming claims statuses
14. Withdrawal listing/route behavior
15. Responsive + keyboard/label checks
16. Production-like hard refresh / direct entry
17. Browser history around publication cancel
18. Multi-tab stale coherence sanity check
