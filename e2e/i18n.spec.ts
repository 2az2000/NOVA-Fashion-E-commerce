import { expect, test } from "@playwright/test";

/**
 * Locale routing and RTL smoke suite (docs/I18N.md, docs/TESTING_STRATEGY.md). Every storefront
 * URL carries its locale; Persian renders right-to-left with Persian chrome.
 */

test.describe("locale routing", () => {
  test("/ negotiates English by default", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("/ negotiates Persian from Accept-Language", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fa-IR" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/fa$/);
    await context.close();
  });

  test("Persian renders right-to-left with Persian chrome", async ({ page }) => {
    await page.goto("/fa?intro=0");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "fa");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("link", { name: "پرش به محتوا" })).toBeAttached();
    await expect(page.getByRole("contentinfo")).toContainText("همه‌ی محصولات");
    await expect(page.getByRole("button", { name: /^سبد، ۰ کالا$/ })).toBeVisible();
    await expect(page).toHaveTitle(/فراتر از معمول/);
  });

  test("language switch keeps the page and query, and is remembered", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/en?intro=0");
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: /Language: فارسی/ }).click();
    await expect(page).toHaveURL(/\/fa\?intro=0$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // The choice is stored in NEXT_LOCALE and wins over Accept-Language on the next visit to /.
    await page.goto("/");
    await expect(page).toHaveURL(/\/fa$/);
  });

  test("unknown paths render the localised 404", async ({ page }) => {
    const en = await page.goto("/en/does-not-exist");
    expect(en?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing in this hall.");

    const fa = await page.goto("/fa/does-not-exist");
    expect(fa?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("در این سالن چیزی نیست.");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("Persian newsletter errors come from the Persian catalogue", async ({ page }) => {
    await page.goto("/fa?intro=0");
    await page.getByLabel("ایمیل").fill("not-an-email");
    await page.getByRole("button", { name: /به سیگنال بپیوندید/ }).click();
    await expect(page.getByText("یک نشانی ایمیل معتبر وارد کنید.")).toBeVisible();
  });
});
