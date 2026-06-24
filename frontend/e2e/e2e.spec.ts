import { test, expect } from "@playwright/test";

test.describe("Amdox ERP E2E Router Checks", () => {
  test("successfully shows landing auth screens", async ({ page }) => {
    // Navigate to the login page (root fallback or explicitly /login)
    await page.goto("/login");
    // Verify login headers render
    await expect(page.locator("h1")).toContainText("Enterprise Login");
  });
});
