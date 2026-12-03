import { expect, test } from "@playwright/test";

test("VERTEX bilingual scalable sales page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('div[lang="es"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Servicios fullstack");
  await expect(page.getByRole("heading", { name: "Servicios" })).toBeVisible();
  await expect(page.locator("#order")).toBeVisible();
  await expect(page.locator("#agent")).toBeVisible();

  await page.getByRole("link", { name: "EN" }).click();
  await expect(page.locator('div[lang="en"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Fullstack services");
});
