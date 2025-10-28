import { test, expect } from "@playwright/test";

test("Create receiver and view list", async ({ page }) => {
  // login as test user (skip login details for brevity — use test fixture)
  await page.goto("/receivers");
  await page.click('text=Nuevo receptor');
  await page.fill('input[name="name"]', 'E2E Test');
  await page.fill('input[name="relationship"]', 'amigo');
  await page.click('button:has-text("Guardar")');
  await expect(page.locator('text=E2E Test')).toBeVisible();
});
