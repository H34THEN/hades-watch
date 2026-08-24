import { test, expect } from "@playwright/test";
import { loadManifest, login, VIEWPORTS } from "./helpers";

test.describe("workshop accessibility repair", () => {
  test("CommandButton accessible names exclude decorative prompt and CTAs are single interactive roots", async ({
    page,
  }) => {
    const fixtures = loadManifest();
    const fieldControlWarnings: string[] = [];
    page.on("console", (msg) => {
      const text = msg.text();
      if (/FieldControl|changing the default value state/i.test(text)) {
        fieldControlWarnings.push(text);
      }
    });

    await login(page, fixtures.owner.email, fixtures.owner.password);

    await page.goto("/xenobiology");
    const startSynthesis = page.getByRole("link", { name: /^start synthesis$/i });
    await expect(startSynthesis).toBeVisible();
    await expect(startSynthesis).toHaveAccessibleName(/^start synthesis$/i);
    await expect(startSynthesis).toHaveAttribute("href", "/xenobiology/generate");
    await expect(page.getByRole("link", { name: /^blank field record$/i })).toHaveAttribute(
      "href",
      "/xenobiology/new",
    );
    await expect(page.locator("main a:has(button), main button:has(a)")).toHaveCount(0);
    await expect(page.locator('main a[href="/xenobiology/generate"] button')).toHaveCount(0);

    await startSynthesis.focus();
    await expect(startSynthesis).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/xenobiology\/generate/);

    const fauna = page.getByRole("button", { name: /^fauna$/i });
    await expect(fauna).toBeVisible();
    await expect(fauna).toHaveAccessibleName(/^fauna$/i);
    await expect(page.getByRole("button", { name: /^> fauna$/i })).toHaveCount(0);

    await page.goto(`/xenobiology/record/${fixtures.publishable.id}`);
    await expect(page.getByLabel(/^species key$/i)).toBeVisible();
    await expect(page.getByLabel(/^body plan marker$/i)).toBeVisible();
    await expect(page.getByLabel(/^metabolism marker$/i)).toBeVisible();
    await expect(page.getByLabel(/^working title$/i)).toBeVisible();

    const publicationCta = page.getByRole("link", { name: /^review publication boundary$/i });
    await expect(publicationCta).toHaveCount(1);
    await expect(page.locator("main a:has(button), main button:has(a)")).toHaveCount(0);

    await publicationCta.click();
    await expect(page).toHaveURL(/\/publish/);
    await expect(page.getByRole("link", { name: /^cancel — keep private$/i })).toBeVisible();
    await expect(page.getByLabel(/^public title$/i)).toBeVisible();

    expect(fieldControlWarnings, fieldControlWarnings.join("\n")).toEqual([]);
  });

  test("identity sealing path still completes with labelled controls", async ({ page }) => {
    const fixtures = loadManifest();
    await login(page, fixtures.owner.email, fixtures.owner.password);
    await page.goto(`/xenobiology/record/${fixtures.unsealed.id}`);

    await expect(page.getByLabel(/^species key$/i)).toBeVisible();
    await page.getByLabel(/^species key$/i).fill(`e2e_a11y_seal_${fixtures.runId}`);
    await page.getByLabel(/^body plan marker$/i).fill("bilateral_cursorial");
    await page.getByLabel(/^metabolism marker$/i).fill("aerobic");
    await page.getByRole("button", { name: /^seal identity$/i }).click();
    await expect(page.getByText(/identity sealed/i).first()).toBeVisible();
    await page.reload();
    await expect(page.getByText(/sealed/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^review publication boundary$/i })).toHaveCount(1);
  });

  for (const viewport of [
    VIEWPORTS[0], // 1440×900
    VIEWPORTS[3], // 390×844
  ] as const) {
    test(`workshop CTAs remain usable at ${viewport.name}`, async ({ page }) => {
      const fixtures = loadManifest();
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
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
        await expect(page.locator("main a:has(button), main button:has(a)")).toHaveCount(0);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${viewport.name} ${path}`).toBeLessThan(48);
      }
    });
  }
});
