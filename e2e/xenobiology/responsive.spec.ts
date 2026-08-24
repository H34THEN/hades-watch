import { test, expect } from "@playwright/test";
import { VIEWPORTS, loadManifest, login } from "./helpers";

test.describe("responsive archive and workshop", () => {
  for (const viewport of VIEWPORTS) {
    test(`compendium and named dossier at ${viewport.name}`, async ({ page }) => {
      const fixtures = loadManifest();
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/compendium");
      await expect(page.getByRole("heading", { name: /xenobiology compendium/i })).toBeVisible();
      const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflowX, `${viewport.name} compendium horizontal overflow`).toBeLessThan(48);

      await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const dossierOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(dossierOverflow, `${viewport.name} dossier horizontal overflow`).toBeLessThan(48);
      await expect(page.getByText(/undefined/i)).toHaveCount(0);
    });
  }

  test("workshop, private record, publication review, naming claims, field uplink at mobile width", async ({
    page,
  }) => {
    const fixtures = loadManifest();
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, fixtures.owner.email, fixtures.owner.password);

    for (const path of [
      "/xenobiology",
      `/xenobiology/record/${fixtures.publishable.id}`,
      `/xenobiology/record/${fixtures.publishable.id}/publish`,
      "/xenobiology/my-naming-claims",
      "/xenobiology/companion",
    ]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} overflow`).toBeLessThan(64);
    }
  });
});
