import { expect, test } from "@playwright/test";

/**
 * Homepage smoke suite (docs/TESTING_STRATEGY.md). Runs against the production build.
 * `?intro=0` skips the cinematic intro unless the test is about the intro.
 */

test.describe("homepage", () => {
  test("renders the hero lockup and every section", async ({ page }) => {
    await page.goto("/en?intro=0");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Beyond the\s*Ordinary\./i);
    for (const name of [
      "New arrivals",
      "Null Space",
      "Best sellers",
      "Shop by category",
      "Signal",
      "Garments as instruments.",
      "Be first in the hall",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
    await expect(page.getByRole("contentinfo")).toBeAttached();
  });

  test("skip intro reveals the lockup and focuses the heading", async ({ page }) => {
    await page.goto("/en?intro=1");
    const skip = page.getByRole("button", { name: /skip intro/i });
    await expect(skip).toBeVisible();
    await skip.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(skip).toBeHidden();
  });

  test("returning visitors get the quick intro", async ({ page }) => {
    await page.goto("/en?intro=0");
    await page.evaluate(() => localStorage.setItem("nova.intro.v1", "seen"));
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "quick");
    // Quick intro (≈1.5s + scene wait) completes well within the timeout.
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.+/, { timeout: 8000 });
  });

  test("product preview opens from the keyboard and returns focus", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow is a desktop concern");
    await page.goto("/en?intro=0");
    const inspect = page.getByRole("button", { name: "Inspect N-01", exact: true });
    await inspect.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Void Shell Parka" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(inspect).toBeFocused();
  });

  test("adding to bag updates the count and the bag sheet", async ({ page }) => {
    await page.goto("/en?intro=0");
    const dialog = page.getByRole("dialog", { name: "Monolith Hoodie" });
    // The card is server-rendered: retry until hydration has attached the handler.
    await expect(async () => {
      await page.getByRole("button", { name: "Quick view: Monolith Hoodie" }).first().click();
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(dialog.getByRole("button", { name: /select a size/i })).toBeDisabled();
    await dialog.getByText("M", { exact: true }).click();
    await dialog.getByRole("button", { name: /add to bag/i }).click();
    await dialog.getByRole("button", { name: /view bag/i }).click();
    const bag = page.getByRole("dialog", { name: /bag/i });
    await expect(bag).toContainText("Monolith Hoodie");
    await expect(bag).toContainText("$260");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Bag, 1 item" })).toBeVisible();
  });

  test("newsletter validates and is honest about the prototype", async ({ page }) => {
    await page.goto("/en?intro=0");
    const email = page.getByLabel("Email");
    await email.fill("not-an-email");
    await page.getByRole("button", { name: /join the signal/i }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await email.fill("studio@nova.example");
    await page.getByRole("button", { name: /join the signal/i }).click();
    await expect(page.getByText(/no email was sent/i)).toBeVisible();
  });
});

test.describe("fallbacks", () => {
  test("reduced motion shows the final state immediately", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: /skip intro/i })).toHaveCount(0);
    await context.close();
  });

  test("static tier shows the poster and no canvas", async ({ page }) => {
    await page.goto("/en?intro=0&tier=static");
    await expect(page.locator("[data-hero-poster] img")).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page.locator("#top canvas")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
