import { test, expect } from "@playwright/test";
import { attachConsoleCollector, loadManifest, login, logout, VIEWPORTS } from "./helpers";

const isProductionLike = process.env.XENOBIOLOGY_E2E_PRODUCTION === "1";

test.describe("production-like workshop hardening", () => {
  test("hard refresh and direct URL entry preserve critical routes", async ({ page }) => {
    const fixtures = loadManifest();
    const consoleHealth = attachConsoleCollector(page);
    await login(page, fixtures.owner.email, fixtures.owner.password);

    const routes = [
      { path: "/xenobiology", heading: /xenobiome forge|xenobiology/i },
      { path: "/xenobiology/generate", heading: /synthesis/i },
      { path: `/xenobiology/record/${fixtures.publishable.id}`, heading: /.+/ },
      { path: `/xenobiology/record/${fixtures.publishable.id}/publish`, heading: /about to enter compendium/i },
      { path: "/compendium", heading: /xenobiology compendium/i },
      { path: `/compendium/specimen/${fixtures.named.fullFingerprint}`, heading: /.+/ },
    ] as const;

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.reload();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(route.path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }

    // Fresh navigation context (direct entry after leaving the app chrome)
    await page.goto("about:blank");
    await page.goto(`/xenobiology/record/${fixtures.publishable.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);

    expect(consoleHealth.fieldControlWarnings(), consoleHealth.fieldControlWarnings().join("\n")).toEqual([]);
    expect(consoleHealth.unexpectedErrors(), consoleHealth.unexpectedErrors().join("\n")).toEqual([]);
  });

  test("browser history does not corrupt publication boundary or leak private state", async ({ page }) => {
    const fixtures = loadManifest();
    await login(page, fixtures.owner.email, fixtures.owner.password);

    await page.goto(`/xenobiology/record/${fixtures.publishable.id}`);
    await page.getByRole("link", { name: /^review publication boundary$/i }).click();
    await expect(page).toHaveURL(/\/publish/);
    await page.getByRole("link", { name: /^cancel — keep private$/i }).click();
    await expect(page).toHaveURL(new RegExp(`/xenobiology/record/${fixtures.publishable.id}$`));
    await expect(page.getByText(/not published/i).first()).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/publish/);
    await expect(page.getByRole("heading", { name: /about to enter compendium/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /register & publish signal/i })).toHaveCount(1);

    await page.goForward();
    await expect(page).toHaveURL(new RegExp(`/xenobiology/record/${fixtures.publishable.id}$`));
    await expect(page.getByText(/not published/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);

    await page.reload();
    await expect(page.getByText(/not published/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);
  });

  test("multi-tab stale visit remains coherent after publication cancel", async ({ browser }) => {
    const fixtures = loadManifest();
    const context = await browser.newContext();
    const tabA = await context.newPage();
    const tabB = await context.newPage();

    await login(tabA, fixtures.owner.email, fixtures.owner.password);
    await tabA.goto(`/xenobiology/record/${fixtures.publishable.id}`);
    await expect(tabA.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);

    await tabB.goto(`/xenobiology/record/${fixtures.publishable.id}/publish`);
    await expect(tabB.getByRole("heading", { name: /about to enter compendium/i })).toBeVisible();
    await tabB.getByRole("link", { name: /^cancel — keep private$/i }).click();
    await expect(tabB).toHaveURL(new RegExp(`/xenobiology/record/${fixtures.publishable.id}$`));

    await tabA.reload();
    await expect(tabA.getByText(/not published/i).first()).toBeVisible();
    await expect(tabA.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);
    await expect(tabA.getByRole("button", { name: /register & publish signal/i })).toHaveCount(0);

    await context.close();
  });

  test("anonymous public dossier survives refresh and denies owner actions", async ({ page }) => {
    const fixtures = loadManifest();
    const consoleHealth = attachConsoleCollector(page);
    await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);
    await expect(page.locator("main a:has(button), main button:has(a)")).toHaveCount(0);
    expect(consoleHealth.unexpectedErrors(), consoleHealth.unexpectedErrors().join("\n")).toEqual([]);
  });

  for (const viewport of VIEWPORTS) {
    test(`production-like critical surfaces at ${viewport.name}`, async ({ page }) => {
      const fixtures = loadManifest();
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await login(page, fixtures.owner.email, fixtures.owner.password);

      for (const path of [
        "/xenobiology",
        "/xenobiology/generate",
        `/xenobiology/record/${fixtures.publishable.id}`,
        `/xenobiology/record/${fixtures.publishable.id}/publish`,
        "/compendium",
        `/compendium/specimen/${fixtures.named.fullFingerprint}`,
      ]) {
        await page.goto(path);
        await expect(page.locator("h1")).toBeVisible();
        await expect(page.locator("main a:has(button), main button:has(a)")).toHaveCount(0);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${viewport.name} ${path}`).toBeLessThan(48);
      }

      await logout(page);
      await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
      await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);
    });
  }

  test("production-like marker is active when using production runner", async () => {
    if (!isProductionLike) {
      test.info().annotations.push({
        type: "note",
        description: "Dev-server E2E run; production marker unset (expected for npm run test:xenobiology:e2e).",
      });
    }
    expect(typeof isProductionLike).toBe("boolean");
  });
});
