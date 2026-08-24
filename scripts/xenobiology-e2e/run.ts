import "dotenv/config";
import { spawnSync } from "node:child_process";
import { e2eWebServerEnv, resolveE2EEnv } from "./safety";
import { ensureLocalE2EDatabase } from "./ensure-db";
import { cleanupE2EFixtures, seedE2EFixtures } from "./fixtures";

async function main() {
  process.env.XENOBIOLOGY_E2E = process.env.XENOBIOLOGY_E2E ?? "1";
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

  const extraArgs = process.argv.slice(2);
  const result = spawnSync("npx", ["playwright", "test", ...extraArgs], {
    stdio: "inherit",
    env: {
      ...e2eWebServerEnv(safe),
      XENOBIOLOGY_E2E: "1",
      XENOBIOLOGY_E2E_DATABASE_URL: safe.databaseUrl,
      PLAYWRIGHT_BASE_URL: safe.baseUrl,
    },
  });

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
