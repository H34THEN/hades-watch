import { URL } from "node:url";

const PRODUCTION_HOST_MARKERS = [
  "hadeswatch.com",
  "www.hadeswatch.com",
  "hostinger",
  "rds.amazonaws.com",
  "neon.tech",
  "supabase.co",
  "railway.app",
  "render.com",
];

const PRODUCTION_DB_NAMES = new Set([
  "hadeswatch_next",
  "hadeswatch_prod",
  "hadeswatch_production",
]);

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

export type SafeE2EEnv = {
  databaseUrl: string;
  baseUrl: string;
  authSecret: string;
  authUrl: string;
  appUrl: string;
};

function fail(message: string): never {
  throw new Error(`XENOBIOLOGY E2E SAFETY: ${message}`);
}

function parsePostgresUrl(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    fail("DATABASE URL is not a valid URL.");
  }
}

export function assertSafeDatabaseUrl(raw: string, label: string): URL {
  const url = parsePostgresUrl(raw);
  if (!/^postgres(ql)?:$/.test(url.protocol)) {
    fail(`${label} must be a postgres URL.`);
  }
  const host = url.hostname.toLowerCase();
  if (!LOCAL_HOSTS.has(host)) {
    fail(`${label} host "${host}" is not a local loopback address.`);
  }
  if (PRODUCTION_HOST_MARKERS.some((marker) => host.includes(marker) || raw.toLowerCase().includes(marker))) {
    fail(`${label} matches a production host pattern.`);
  }
  const dbName = url.pathname.replace(/^\//, "").split("?")[0]?.toLowerCase() ?? "";
  if (PRODUCTION_DB_NAMES.has(dbName) || dbName === "hadeswatch_db") {
    fail(`${label} database name "${dbName}" is not an E2E-isolated database.`);
  }
  if (!/(e2e|_test|test_)/.test(dbName)) {
    fail(`${label} database name "${dbName}" must include e2e or test.`);
  }
  return url;
}

export function assertSafeBaseUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    fail("PLAYWRIGHT_BASE_URL is not a valid URL.");
  }
  if (!LOCAL_HOSTS.has(url.hostname.toLowerCase())) {
    fail(`PLAYWRIGHT_BASE_URL host "${url.hostname}" is not local. Production targets are forbidden.`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    fail("PLAYWRIGHT_BASE_URL must be http(s).");
  }
  const lowered = raw.toLowerCase();
  if (lowered.includes("hadeswatch.com")) {
    fail("hadeswatch.com is not a writable E2E target.");
  }
  return url;
}

export function resolveE2EEnv(env: NodeJS.ProcessEnv = process.env): SafeE2EEnv {
  if (env.NODE_ENV === "production") {
    fail("NODE_ENV=production is not allowed for Xenobiology E2E writes.");
  }
  if (env.XENOBIOLOGY_E2E !== "1") {
    fail("Set XENOBIOLOGY_E2E=1 to opt in to disposable fixture writes.");
  }
  const databaseUrl = env.XENOBIOLOGY_E2E_DATABASE_URL?.trim();
  if (!databaseUrl) {
    fail(
      "XENOBIOLOGY_E2E_DATABASE_URL is required. Do not reuse the developer DATABASE_URL. Example: postgresql://USER:PASS@localhost:5432/hadeswatch_xeno_e2e",
    );
  }
  assertSafeDatabaseUrl(databaseUrl, "XENOBIOLOGY_E2E_DATABASE_URL");

  const baseUrl = env.PLAYWRIGHT_BASE_URL?.trim() || "http://localhost:4173";
  assertSafeBaseUrl(baseUrl);

  const authSecret = env.AUTH_SECRET?.trim();
  if (!authSecret || authSecret.length < 16) {
    fail("AUTH_SECRET must be present for the E2E Next.js server.");
  }

  return {
    databaseUrl,
    baseUrl,
    authSecret,
    // Always align auth/app URLs with the Playwright origin. Inheriting a
    // developer .env AUTH_URL (often http://localhost:3000) breaks production-like
    // CSP + next-auth client redirects when the suite serves on :4173.
    authUrl: baseUrl,
    appUrl: baseUrl,
  };
}

export function e2eWebServerEnv(
  safe: SafeE2EEnv,
  options: { mode?: "development" | "production" } = {},
): NodeJS.ProcessEnv {
  const mode = options.mode ?? "development";
  return {
    ...process.env,
    NODE_ENV: mode,
    XENOBIOLOGY_E2E: "1",
    DATABASE_URL: safe.databaseUrl,
    AUTH_SECRET: safe.authSecret,
    AUTH_URL: safe.authUrl || safe.baseUrl,
    // next-auth/react inlines NEXTAUTH_URL into the client bundle (AUTH_URL alone is not enough).
    NEXTAUTH_URL: safe.authUrl || safe.baseUrl,
    NEXT_PUBLIC_APP_URL: safe.appUrl || safe.baseUrl,
    RATE_LIMIT_ENABLED: "false",
    PLAYWRIGHT_BASE_URL: safe.baseUrl,
  };
}
