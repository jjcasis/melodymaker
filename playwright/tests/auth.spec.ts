import { test, expect } from "@playwright/test";

test("Sign up and login flow", async ({ page }) => {
  await page.goto("/signup"); // assuming you have /signup
  await page.fill('input[type="email"]', 'e2e+test@example.com');
  await page.fill('input[type="password"]', 'Password123!');
  await page.click('button[type="submit"]');
  // Expect redirect or success message
  await expect(page).toHaveURL(/dashboard/);
});
