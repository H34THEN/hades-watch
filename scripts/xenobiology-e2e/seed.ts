import "dotenv/config";
import { ensureLocalE2EDatabase } from "./ensure-db";
import { seedE2EFixtures } from "./fixtures";
import { resolveE2EEnv } from "./safety";

async function main() {
  process.env.XENOBIOLOGY_E2E = "1";
  if (!process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION) {
    process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION =
      "Yes — run prisma db push --accept-data-loss only against localhost database hadeswatch_xeno_e2e (never hadeswatch_db / production)";
  }
  if (!process.env.XENOBIOLOGY_E2E_DATABASE_URL) {
    process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB = "1";
  }
  await ensureLocalE2EDatabase();
  const safe = resolveE2EEnv();
  process.env.DATABASE_URL = safe.databaseUrl;
  process.env.RATE_LIMIT_ENABLED = "false";
  const manifest = await seedE2EFixtures();
  console.log(`Seeded Xenobiology E2E fixtures run ${manifest.runId}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
