import { test, expect } from "@playwright/test";
import { expectNoForbiddenText, loadManifest, login, logout } from "./helpers";

test.describe.serial("public archive privacy and ownership", () => {
  test("named, unnamed, minimal, and rich dossiers render coherent public layers", async ({ page }) => {
    const fixtures = loadManifest();
    await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/luminous glass-spine runner/i);
    await expect(page.getByText(/canonical name/i).first()).toBeVisible();
    await expect(page.getByText(/observation title/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: `e2e-xenobiologist-${fixtures.runId}`, exact: true })).toBeVisible();
    await expect(page.getByText(/science ledger/i).first()).toBeVisible();
    await expect(page.getByText(/grounded/i).first()).toBeVisible();
    await expect(page.getByText(/not disclosed in public archive/i)).toBeVisible();
    await page.getByText(/advanced technical details/i).click();
    await expect(page.getByText(fixtures.named.fullFingerprint)).toBeVisible();
    await expect(page.getByText(/created by eid0lon/i)).toHaveCount(0);

    await page.goto(`/compendium/specimen/${fixtures.unnamed.fullFingerprint}`);
    await expect(page.getByRole("heading", { level: 1, name: /unnamed signal/i })).toBeVisible();
    await expect(page.getByText(/undefined/i)).toHaveCount(0);

    await page.goto(`/compendium/specimen/${fixtures.minimal.fullFingerprint}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/undefined/i)).toHaveCount(0);
    await expect(page.getByText(/null/i)).toHaveCount(0);

    await page.goto(`/compendium/specimen/${fixtures.rich.fullFingerprint}`);
    await expect(page.getByText(/scientific profile/i).first()).toBeVisible();
    await expect(page.getByText(/body plan/i).first()).toBeVisible();
    await expect(page.getByText(/related archive|more in this classification|more by this discoverer/i).first()).toBeVisible();
  });

  test("private sentinel and forbidden categories stay out of public dossier", async ({ page }) => {
    const fixtures = loadManifest();
    await page.goto(`/compendium/specimen/${fixtures.privacy.fullFingerprint}`);
    await expectNoForbiddenText(page, [
      fixtures.privacy.privateSentinel!,
      "SECRET_E2E_MOD_NOTE",
      "reliquary",
      "pkce",
      "accessToken",
      "refreshToken",
      fixtures.owner.email,
      fixtures.owner.id,
    ]);
  });

  test("owner controls appear for owner and are denied for second user and anonymous", async ({ page }) => {
    const fixtures = loadManifest();
    await login(page, fixtures.owner.email, fixtures.owner.password);
    await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
    await expect(page.getByTestId("xeno-owner-actions")).toBeVisible();
    await expect(page.getByRole("link", { name: /open private record/i })).toBeVisible();

    await logout(page);
    await login(page, fixtures.observer.email, fixtures.observer.password);
    await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);

    const privateResponse = await page.goto(`/xenobiology/record/${fixtures.named.recordId}`);
    expect(privateResponse?.status() === 404 || page.url().includes("/login") || (await page.getByText(/not found/i).count()) > 0).toBeTruthy();
    await expect(page.getByLabel(/private field notes/i)).toHaveCount(0);

    await logout(page);
    await page.goto(`/compendium/specimen/${fixtures.named.fullFingerprint}`);
    await expect(page.getByTestId("xeno-owner-actions")).toHaveCount(0);
  });

  test("withdrawn publications leave listings and public specimen route", async ({ page }) => {
    const fixtures = loadManifest();
    await page.goto("/compendium");
    await expect(page.getByText(fixtures.withdrawn.publicTitle)).toHaveCount(0);
    const response = await page.goto(`/compendium/specimen/${fixtures.withdrawn.fullFingerprint}`);
    expect(response?.status()).toBe(404);
  });
});
