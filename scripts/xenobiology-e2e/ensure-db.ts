import "dotenv/config";
import { spawnSync } from "node:child_process";
import { Client } from "pg";
import { assertSafeDatabaseUrl } from "./safety";

function fail(message: string): never {
  throw new Error(`XENOBIOLOGY E2E DB: ${message}`);
}

function replaceDatabaseName(raw: string, dbName: string): string {
  const url = new URL(raw);
  url.pathname = `/${dbName}`;
  return url.toString();
}

function adminUrlFor(raw: string): string {
  const url = new URL(raw);
  url.pathname = "/postgres";
  return url.toString();
}

export async function ensureLocalE2EDatabase(): Promise<string> {
  if (process.env.XENOBIOLOGY_E2E !== "1") {
    fail("Set XENOBIOLOGY_E2E=1 before creating a local E2E database.");
  }
  if (process.env.NODE_ENV === "production") {
    fail("Refusing to create E2E database while NODE_ENV=production.");
  }

  let target = process.env.XENOBIOLOGY_E2E_DATABASE_URL?.trim();
  if (!target) {
    if (process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB !== "1") {
      fail("XENOBIOLOGY_E2E_DATABASE_URL is missing. Set it, or set XENOBIOLOGY_E2E_CREATE_LOCAL_DB=1 to create localhost/hadeswatch_xeno_e2e.");
    }
    const source = process.env.DATABASE_URL?.trim();
    if (!source) fail("DATABASE_URL is required to derive a local E2E database URL.");
    const sourceUrl = new URL(source);
    if (!["localhost", "127.0.0.1", "::1"].includes(sourceUrl.hostname)) {
      fail("Refusing to derive E2E database credentials from a non-local DATABASE_URL.");
    }
    target = replaceDatabaseName(source, "hadeswatch_xeno_e2e");
  }

  const parsed = assertSafeDatabaseUrl(target, "XENOBIOLOGY_E2E_DATABASE_URL");
  const dbName = parsed.pathname.replace(/^\//, "").split("?")[0];

  const recreate = process.env.XENOBIOLOGY_E2E_RESET_DB === "1";

  const admin = new Client({ connectionString: adminUrlFor(target) });
  await admin.connect();
  try {
    const existing = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
    if (existing.rowCount && recreate) {
      await admin.query(
        `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
        [dbName],
      );
      await admin.query(`DROP DATABASE "${dbName}"`);
      console.log(`Dropped isolated E2E database ${dbName} for a clean schema push`);
    }
    const still = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
    if (!still.rowCount) {
      await admin.query(`CREATE DATABASE "${dbName}" TEMPLATE template0`);
      console.log(`Created local E2E database ${dbName}`);
    } else {
      console.log(`Using existing local E2E database ${dbName}`);
    }
  } finally {
    await admin.end();
  }

  const migrate = spawnSync("npx", ["prisma", "db", "push", "--accept-data-loss"], {
    env: {
      ...process.env,
      DATABASE_URL: target,
      PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION:
        process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION ??
        "Yes — run prisma db push --accept-data-loss only against localhost database hadeswatch_xeno_e2e (never hadeswatch_db / production)",
    },
    stdio: "inherit",
    cwd: process.cwd(),
  });
  if (migrate.status !== 0) {
    fail("prisma db push failed against the E2E database.");
  }

  process.env.XENOBIOLOGY_E2E_DATABASE_URL = target;
  return target;
}
