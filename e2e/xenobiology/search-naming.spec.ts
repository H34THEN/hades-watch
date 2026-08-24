import { test, expect } from "@playwright/test";
import { loadManifest, login } from "./helpers";

test.describe.serial("compendium search filters and naming claims", () => {
  test("anonymous archive search and naming filters", async ({ page }) => {
    const fixtures = loadManifest();
    await page.goto("/compendium");
    await expect(page.getByRole("heading", { name: /xenobiology compendium/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /what was discovered here/i })).toBeVisible();

    await page.getByLabel(/search public discoveries/i).fill(fixtures.named.canonicalName!);
    await page.getByRole("button", { name: /^apply$/i }).click();
    await expect(page.getByRole("heading", { name: /browse results/i })).toBeVisible();
    await expect(page.getByRole("link", { name: new RegExp(fixtures.named.canonicalName!.slice(0, 24), "i") }).first()).toBeVisible();

    await page.goto("/compendium");
    await page.getByLabel(/search public discoveries/i).fill(fixtures.named.fullFingerprint.slice(0, 12));
    await page.getByRole("button", { name: /^apply$/i }).click();
    await expect(page.getByRole("link", { name: /luminous glass-spine runner/i }).first()).toBeVisible();

    await page.goto("/compendium");
    await page.getByLabel(/search public discoveries/i).fill("no-such-e2e-discovery-zzz");
    await page.getByRole("button", { name: /^apply$/i }).click();
    await expect(page.getByText(/no public discoveries match/i)).toBeVisible();

    await page.goto("/compendium?naming=named");
    await expect(page.getByRole("link", { name: /luminous glass-spine runner/i }).first()).toBeVisible();
    await page.goto("/compendium?naming=unnamed");
    await expect(page.getByRole("link", { name: /unnamed signal/i }).first()).toBeVisible();
    await page.goto("/compendium?naming=pending");
    await expect(page.locator("article").filter({ hasText: /naming pending/i }).first()).toBeVisible();

    await page.goto("/compendium/fauna");
    await expect(page.getByRole("heading", { name: /fauna/i }).first()).toBeVisible();
  });

  test("public archive search and workshop nav are labelled and keyboard-focusable", async ({ page }) => {
    await page.goto("/compendium");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const search = page.getByLabel(/search public discoveries/i);
    await search.focus();
    await expect(search).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();

    await page.goto("/login");
    await expect(page.getByRole("textbox", { name: /email or codename/i })).toBeVisible();
    await expect(page.getByRole("textbox", { name: /^password$/i })).toBeVisible();
  });

  test("naming claims communicate supported statuses", async ({ page }) => {
    const fixtures = loadManifest();
    await login(page, fixtures.owner.email, fixtures.owner.password);
    await page.goto("/xenobiology/my-naming-claims");
    await expect(page.getByRole("heading", { name: /my naming claims/i })).toBeVisible();
    await expect(page.getByText(/canonical name accepted/i).first()).toBeVisible();
    await expect(page.getByText(/proposal pending review/i).first()).toBeVisible();
    await expect(page.getByText(/last proposal rejected/i).first()).toBeVisible();
    await expect(page.getByText(/formatting or quality/i).first()).toBeVisible();
    await expect(page.getByText(/SECRET_E2E_MOD_NOTE/i)).toHaveCount(0);
    await expect(page.getByText(/last proposal withdrawn/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /view in compendium/i }).first()).toBeVisible();
  });
});
