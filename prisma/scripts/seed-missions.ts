import "dotenv/config";
import { execSync } from "node:child_process";

/**
 * Idempotent starter mission seed — runs First Descent + Underwatch Civic Action packs.
 * Does not seed fake completions or test users.
 */
console.log("Seeding starter field missions (First Descent + Underwatch Civic Action)...");

execSync("tsx prisma/scripts/seed-missions-first-descent.ts", { stdio: "inherit" });
execSync("tsx prisma/scripts/seed-missions-underwatch-civic-action.ts", { stdio: "inherit" });

console.log("Mission seed complete.");
