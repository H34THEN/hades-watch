import "dotenv/config";
import { cleanupE2EFixtures } from "./fixtures";
import { resolveE2EEnv } from "./safety";

async function main() {
  process.env.XENOBIOLOGY_E2E = "1";
  const safe = resolveE2EEnv();
  process.env.DATABASE_URL = safe.databaseUrl;
  await cleanupE2EFixtures();
  console.log("Cleaned Xenobiology E2E fixtures.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
