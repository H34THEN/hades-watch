import { test, expect } from "@playwright/test";
import { loadManifest, login, logout } from "./helpers";

test.describe.serial("workshop lifecycle", () => {
  test("hub, forge, generate, save, reopen, edit, dossier, seal, publication cancel/publish", async ({
    page,
  }) => {
    const fixtures = loadManifest();
    await login(page, fixtures.owner.email, fixtures.owner.password);

    await page.goto("/xenobiology");
    await expect(page.getByTestId("xeno-workshop-primary")).toBeVisible();
    await expect(page.getByRole("heading", { name: /enter the forge/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^compendium$/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /private records/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /field uplink/i })).toBeVisible();
    await expect(page.getByText(/consult eid0lon|open xenobiologist/i).first()).toBeVisible();
    await expect(page.getByText(/eid0lon generated canonical/i)).toHaveCount(0);

    await page.getByRole("button", { name: /start synthesis/i }).click();
    await expect(page).toHaveURL(/\/xenobiology\/generate/);
    await expect(page.getByRole("status")).toContainText(/saving creates a private/i);
    await page.getByRole("button", { name: /> fauna/i }).click();
    await expect(page.getByRole("heading", { name: /generated dossier/i })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/not published/i).first()).toBeVisible();
    await expect(page.getByText(/unsealed/i).first()).toBeVisible();
    await page.getByRole("button", { name: /save private field record/i }).click();
    await page.waitForURL(/\/xenobiology\/record\//, { timeout: 30_000 });
    const createdUrl = page.url();
    const recordId = createdUrl.match(/record\/([^/?#]+)/)?.[1];
    expect(recordId).toBeTruthy();

    await page.goto("/xenobiology/my-records");
    await page.goto(`/xenobiology/record/${recordId}`);
    const title = page.getByLabel(/working title/i);
    const edited = `E2E Edited ${fixtures.runId}`;
    await title.fill(edited);
    await page.getByRole("button", { name: /save changes/i }).click();
    await expect(page.getByRole("button", { name: /save changes/i })).toBeEnabled();
    await page.reload();
    await expect(title).toHaveValue(edited);

    await expect(page.getByText(/record state/i).first()).toBeVisible();
    await expect(page.getByText(/consult eid0lon/i).first()).toBeVisible();
    await page.getByText(/advanced technical details/i).click();
    await expect(page.getByText(/identity schema|full fingerprint|recipe hash/i).first()).toBeVisible();

    await page.getByLabel(/species key/i).fill(`e2e_ui_seal_${fixtures.runId}`);
    await page.getByLabel(/body plan marker/i).fill("bilateral_cursorial");
    await page.getByLabel(/metabolism marker/i).fill("aerobic");
    await expect(page.getByText(/sealing commits deterministic provenance/i)).toBeVisible();
    await page.getByRole("button", { name: /seal identity/i }).click();
    await expect(page.getByText(/identity sealed/i).first()).toBeVisible();
    await page.reload();
    await expect(page.getByText(/sealed/i).first()).toBeVisible();
    await expect(page.getByLabel(/species key/i)).toHaveValue(`e2e_ui_seal_${fixtures.runId}`);

    await page.getByRole("link", { name: /review publication boundary/i }).click();
    await expect(page).toHaveURL(/\/publish/);
    await expect(page.getByRole("heading", { name: /about to enter compendium/i })).toBeVisible();
    await expect(page.getByText(/will become public/i).first()).toBeVisible();
    await expect(page.getByText(/remains private/i).first()).toBeVisible();
    await page.getByRole("link", { name: /cancel — keep private/i }).click();
    await expect(page).toHaveURL(new RegExp(`/xenobiology/record/${recordId}$`));
    await expect(page.getByText(/not published/i).first()).toBeVisible();

    await page.getByRole("link", { name: /review publication boundary/i }).click();
    await page.getByLabel(/public title/i).fill(`E2E UI Published ${fixtures.runId}`);
    await page.getByRole("checkbox", { name: /publishing this record/i }).check();
    await page.getByRole("checkbox", { name: /first-discovery claim is public attribution/i }).check();
    await page.getByRole("button", { name: /register & publish signal/i }).click();
    await expect(page.getByRole("link", { name: /view in compendium/i })).toBeVisible();
    await page.getByRole("link", { name: /view in compendium/i }).click();
    await expect(page).toHaveURL(/\/compendium\/specimen\//);
    const publicUrl = page.url();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(`E2E UI Published ${fixtures.runId}`).first()).toBeVisible();
    await expect(page.getByTestId("xeno-owner-actions")).toBeVisible();

    await logout(page);
    await page.goto(publicUrl);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);
  });
});
