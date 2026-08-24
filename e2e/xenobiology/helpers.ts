import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import type { XenobiologyFixtureManifest } from "../../scripts/xenobiology-e2e/fixtures";

export function loadManifest(): XenobiologyFixtureManifest {
  const file = path.join(process.cwd(), "e2e/.auth/xenobiology-fixtures.json");
  return JSON.parse(readFileSync(file, "utf8")) as XenobiologyFixtureManifest;
}

export async function login(page: Page, email: string, password: string) {
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.goto("/login");
    const emailField = page.getByRole("textbox", { name: /email or codename/i });
    await expect(emailField).toBeVisible();
    await emailField.click();
    await emailField.fill("");
    await emailField.fill(email);
    await expect(emailField).toHaveValue(email);
    const passwordField = page.getByRole("textbox", { name: /^password$/i });
    await passwordField.click();
    await passwordField.fill("");
    await passwordField.fill(password);
    await expect(passwordField).toHaveValue(password);
    await page.getByRole("button", { name: /^authenticate$/i }).click();
    try {
      await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 });
      return;
    } catch (error) {
      if (attempt === 1) throw error;
    }
  }
}

export async function logout(page: Page) {
  const logout = page.getByRole("button", { name: /logout/i });
  if (await logout.isVisible().catch(() => false)) {
    await logout.click();
    await page.waitForURL(/\/$/);
    return;
  }
  await page.goto("/api/auth/signout");
  const confirm = page.getByRole("button", { name: /sign out/i });
  if (await confirm.isVisible().catch(() => false)) {
    await confirm.click();
  }
}

export async function expectNoForbiddenText(page: Page, needles: string[]) {
  const body = await page.locator("body").innerText();
  const html = await page.content();
  for (const needle of needles) {
    expect(body, `visible text must not contain ${needle}`).not.toContain(needle);
    expect(html, `DOM must not contain ${needle}`).not.toContain(needle);
  }
}

export const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
] as const;
