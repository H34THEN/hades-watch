# Xenobiology Testing

## Fingerprint fixtures

`integration/xenobiology/test-vectors/fingerprint-v1.json`

13 vectors covering:

- Entity types (fauna, flora, planet, clade)
- Key reordering
- NFC/NFD Unicode equivalence
- Unordered trait sets
- Ordered lineage sequences
- Canonical measurements
- Entity type sensitivity
- Metadata exclusion (title/notes not in envelope)

## Run tests

```bash
npm run test:xenobiology
```

Validates:

- Canonical serialized string
- SHA-256 digest
- Display code
- Same/different fingerprint relationships
- Structured secret-key guard

## Independent verification

`simple-fauna` vector verified with:

```bash
echo -n '{"entityType":"fauna","identity":{"bodyPlan":"bilateral","metabolism":"chemotroph","speciesKey":"xen_fauna_001"},"schema":"xenobiology.identity.v1"}' | sha256sum
```

Expected: `3a7b8b4b3a7e3ef2004ca0fec7f9276353feb8c125e5f21c1488be8d314913f0`

## Standard validation

```bash
npm run test:xenobiology
npm run lint
npm run build
npm run db:generate
npx prisma migrate status
```

## Authorization QA

Cross-user and anonymous public-archive browser QA is automated:

```bash
npm run test:xenobiology:e2e
```

See `docs/xenobiology/XENOBIOLOGY_BROWSER_QA.md`. Domain `ownerId` scoping remains enforced in queries and mutations.

W3.5 extends the Playwright suite with workshop accessibility regression coverage (accessible names, nested interactive absence in `main`, identity labels).

Production-like validation (W3.5B):

```bash
npm run test:xenobiology:e2e:production
```

Builds Next with E2E `AUTH_URL`/`NEXTAUTH_URL`/`NEXT_PUBLIC_APP_URL`, serves the standalone production server (`node .next/standalone/server.js`, NODE_ENV=production, port 4173) against the isolated E2E database, then runs the full Chromium suite plus refresh/history/multi-tab hardening.

Wallet concurrency (W3.6):

```bash
npm run test:economy:wallet
```

Isolated-DB regression for concurrent `ensureUserWallet` initialization.
