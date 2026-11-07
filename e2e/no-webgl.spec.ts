import { expect, test } from "@playwright/test";

/**
 * Runs in the `no-webgl` project (Chrome launched with WebGL disabled): capability detection
 * must resolve to the static tier, never mount a canvas, and keep the page fully usable.
 */
test("without WebGL the hero falls back to the static poster", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("[data-hero-poster] img")).toBeVisible();
  await expect(page.locator("#top canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Inspect N-01", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Void Shell Parka" })).toBeVisible();
  expect(errors).toEqual([]);
});
