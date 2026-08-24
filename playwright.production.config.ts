import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";
import { e2eWebServerEnv, resolveE2EEnv } from "./scripts/xenobiology-e2e/safety";

/**
 * Production-like Xenobiology E2E.
 * Orchestrator process stays non-production (fixture safety).
 * webServer runs the standalone Node server with NODE_ENV=production
 * against the isolated E2E database (matches systemd deployment topology).
 */
const safe = resolveE2EEnv();

export default defineConfig({
  testDir: "./e2e/xenobiology",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  outputDir: "test-results",
  use: {
    baseURL: safe.baseUrl,
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // Prefer standalone (repository production topology). Do not use `next start`
    // when output: "standalone" — Next warns and behavior can diverge from deploy.
    command: "node server.js",
    cwd: ".next/standalone",
    url: safe.baseUrl,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      ...e2eWebServerEnv(safe, { mode: "production" }),
      PORT: "4173",
      HOSTNAME: "localhost",
    },
  },
});
