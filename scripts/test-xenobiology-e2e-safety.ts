import assert from "node:assert/strict";
import {
  assertSafeBaseUrl,
  assertSafeDatabaseUrl,
  e2eWebServerEnv,
  resolveE2EEnv,
} from "./xenobiology-e2e/safety";

function expectFail(fn: () => unknown, needle: string) {
  try {
    fn();
    throw new Error(`expected failure containing: ${needle}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    assert.match(message, new RegExp(needle, "i"));
  }
}

assertSafeDatabaseUrl("postgresql://archivist:pass@localhost:5432/hadeswatch_xeno_e2e", "ok");
expectFail(
  () => assertSafeDatabaseUrl("postgresql://archivist:pass@localhost:5432/hadeswatch_db", "db"),
  "not an E2E-isolated",
);
expectFail(
  () => assertSafeDatabaseUrl("postgresql://archivist:pass@localhost:5432/hadeswatch_next", "db"),
  "not an E2E-isolated",
);
expectFail(
  () => assertSafeDatabaseUrl("postgresql://archivist:pass@db.example.com:5432/hadeswatch_xeno_e2e", "db"),
  "not a local loopback",
);
expectFail(() => assertSafeBaseUrl("https://hadeswatch.com"), "not local");
expectFail(() => assertSafeBaseUrl("http://127.0.0.1:4173".replace("127.0.0.1", "hadeswatch.com")), "not local");
assertSafeBaseUrl("http://localhost:4173");
assertSafeBaseUrl("http://127.0.0.1:4173");

expectFail(() => resolveE2EEnv({ NODE_ENV: "production", XENOBIOLOGY_E2E: "1" }), "production");
expectFail(() => resolveE2EEnv({ NODE_ENV: "development" }), "XENOBIOLOGY_E2E=1");
expectFail(
  () =>
    resolveE2EEnv({
      NODE_ENV: "development",
      XENOBIOLOGY_E2E: "1",
    }),
  "XENOBIOLOGY_E2E_DATABASE_URL",
);

const safe = resolveE2EEnv({
  NODE_ENV: "development",
  XENOBIOLOGY_E2E: "1",
  XENOBIOLOGY_E2E_DATABASE_URL: "postgresql://archivist:pass@127.0.0.1:5432/hadeswatch_xeno_e2e",
  AUTH_SECRET: "test-auth-secret-16",
  PLAYWRIGHT_BASE_URL: "http://localhost:4173",
});
assert.equal(safe.baseUrl, "http://localhost:4173");
assert.equal(safe.authUrl, "http://localhost:4173");
assert.equal(safe.appUrl, "http://localhost:4173");

// Developer .env AUTH_URL pointing at :3000 must not leak into the E2E server env.
const aligned = resolveE2EEnv({
  NODE_ENV: "development",
  XENOBIOLOGY_E2E: "1",
  XENOBIOLOGY_E2E_DATABASE_URL: "postgresql://archivist:pass@127.0.0.1:5432/hadeswatch_xeno_e2e",
  AUTH_SECRET: "test-auth-secret-16",
  PLAYWRIGHT_BASE_URL: "http://localhost:4173",
  AUTH_URL: "http://localhost:3000",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
});
assert.equal(aligned.authUrl, "http://localhost:4173");
assert.equal(aligned.appUrl, "http://localhost:4173");
const alignedServer = e2eWebServerEnv(aligned, { mode: "production" });
assert.equal(alignedServer.AUTH_URL, "http://localhost:4173");
assert.equal(alignedServer.NEXTAUTH_URL, "http://localhost:4173");
assert.equal(alignedServer.NEXT_PUBLIC_APP_URL, "http://localhost:4173");

const prodServer = e2eWebServerEnv(safe, { mode: "production" });
assert.equal(prodServer.NODE_ENV, "production");
assert.equal(prodServer.DATABASE_URL, safe.databaseUrl);
assert.equal(prodServer.NEXTAUTH_URL, safe.baseUrl);
assert.equal(prodServer.AUTH_URL, safe.baseUrl);
const devServer = e2eWebServerEnv(safe, { mode: "development" });
assert.equal(devServer.NODE_ENV, "development");

console.log("PASS: xenobiology E2E safety guards");
