import "dotenv/config";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { e2eWebServerEnv, resolveE2EEnv } from "./safety";
import { ensureLocalE2EDatabase } from "./ensure-db";
import { cleanupE2EFixtures, seedE2EFixtures } from "./fixtures";

const BUILD_MARKER = path.join(process.cwd(), ".next", "xenobiology-e2e-production.marker");

/**
 * Production-like Xenobiology browser QA:
 * isolated E2E DB → seed → next build (AUTH_URL=E2E base) → standalone server → Playwright → cleanup.
 *
 * Fixture writes always run in a non-production Node process (fail-closed).
 * Only the Next.js server child receives NODE_ENV=production.
 *
 * AUTH_URL / NEXTAUTH_URL / NEXT_PUBLIC_APP_URL must match the Playwright base URL at build time;
 * next-auth/react inlines NEXTAUTH_URL into client chunks (AUTH_URL alone leaves localhost:3000).
 */
async function main() {
  process.env.XENOBIOLOGY_E2E = process.env.XENOBIOLOGY_E2E ?? "1";
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "XENOBIOLOGY E2E SAFETY: run production-like QA from a non-production Node process. The Next server alone uses NODE_ENV=production.",
    );
  }
  if (!process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION) {
    process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION =
      "Yes — run prisma db push --accept-data-loss only against localhost database hadeswatch_xeno_e2e (never hadeswatch_db / production)";
  }
  if (process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB !== "0") {
    process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB =
      process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB ?? (process.env.XENOBIOLOGY_E2E_DATABASE_URL ? "0" : "1");
  }

  await ensureLocalE2EDatabase();
  const safe = resolveE2EEnv();
  process.env.DATABASE_URL = safe.databaseUrl;
  process.env.RATE_LIMIT_ENABLED = "false";
  process.env.PLAYWRIGHT_BASE_URL = safe.baseUrl;
  process.env.XENOBIOLOGY_E2E_DATABASE_URL = safe.databaseUrl;

  console.log("Seeding Xenobiology E2E fixtures…");
  const manifest = await seedE2EFixtures();
  console.log(`Fixture run ${manifest.runId} ready.`);

  if (process.env.XENOBIOLOGY_E2E_SKIP_BUILD === "1") {
    if (!existsSync(BUILD_MARKER) || !existsSync(path.join(process.cwd(), ".next", "standalone", "server.js"))) {
      throw new Error(
        "XENOBIOLOGY_E2E_SKIP_BUILD=1 requires a prior `npm run test:xenobiology:e2e:production` build (missing standalone or E2E marker).",
      );
    }
    const marker = JSON.parse(readFileSync(BUILD_MARKER, "utf8")) as { baseUrl?: string };
    if (marker.baseUrl !== safe.baseUrl) {
      throw new Error(
        `XENOBIOLOGY_E2E_SKIP_BUILD marker baseUrl mismatch: built for ${marker.baseUrl ?? "(missing)"} but suite uses ${safe.baseUrl}. Rebuild without SKIP_BUILD.`,
      );
    }
    console.log("XENOBIOLOGY_E2E_SKIP_BUILD=1 — reusing E2E-marked standalone production build.");
  } else {
    console.log(
      `Building Next.js production bundle for E2E base ${safe.baseUrl} (AUTH_URL + NEXTAUTH_URL + NEXT_PUBLIC_APP_URL)…`,
    );
    const build = spawnSync("npm", ["run", "build"], {
      stdio: "inherit",
      env: {
        ...process.env,
        // next build must not inherit a development NODE_ENV from the orchestrator shell.
        NODE_ENV: "production",
        DATABASE_URL: safe.databaseUrl,
        AUTH_SECRET: safe.authSecret,
        AUTH_URL: safe.baseUrl,
        NEXTAUTH_URL: safe.baseUrl,
        NEXT_PUBLIC_APP_URL: safe.baseUrl,
      },
    });
    if (build.status !== 0) {
      process.exit(build.status ?? 1);
    }
    writeFileSync(
      BUILD_MARKER,
      JSON.stringify({ baseUrl: safe.baseUrl, builtAt: new Date().toISOString() }, null, 2),
    );
  }

  const extraArgs = process.argv.slice(2);
  const result = spawnSync(
    "npx",
    ["playwright", "test", "-c", "playwright.production.config.ts", ...extraArgs],
    {
      stdio: "inherit",
      env: {
        ...e2eWebServerEnv(safe, { mode: "development" }),
        NODE_ENV: "development",
        XENOBIOLOGY_E2E: "1",
        XENOBIOLOGY_E2E_DATABASE_URL: safe.databaseUrl,
        PLAYWRIGHT_BASE_URL: safe.baseUrl,
        XENOBIOLOGY_E2E_PRODUCTION: "1",
      },
    },
  );

  if (process.env.XENOBIOLOGY_E2E_KEEP === "1") {
    console.log("XENOBIOLOGY_E2E_KEEP=1 — skipping fixture cleanup.");
  } else {
    console.log("Cleaning disposable E2E fixtures…");
    await cleanupE2EFixtures();
  }

  process.exit(result.status ?? 1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
