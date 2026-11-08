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
    await page.goto("/fa");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "fa");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("link", { name: "پرش به محتوا" })).toBeAttached();
    await expect(page.getByRole("contentinfo")).toContainText("همه‌ی محصولات");
    await expect(page.getByRole("button", { name: /^سبد، ۰ کالا$/ })).toBeVisible();
    await expect(page).toHaveTitle(/لباس‌هایی آرام/);
  });

  test("language switch keeps the page and query, and is remembered", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/en?color=x");
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: /Language: فارسی/ }).click();
    await expect(page).toHaveURL(/\/fa\?color=x$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // The choice is stored in NEXT_LOCALE and wins over Accept-Language on the next visit to /.
    await page.goto("/");
    await expect(page).toHaveURL(/\/fa$/);
  });

  test("unknown paths render the localised 404", async ({ page }) => {
    const en = await page.goto("/en/does-not-exist");
    expect(en?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This page could not be found.",
    );

    const fa = await page.goto("/fa/does-not-exist");
    expect(fa?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("این صفحه پیدا نشد.");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("Persian newsletter errors come from the Persian catalogue", async ({ page }) => {
    await page.goto("/fa");
    await page.getByLabel("ایمیل").fill("not-an-email");
    await expect(async () => {
      await page.getByRole("button", { name: "عضویت" }).click();
      await expect(page.getByText("یک نشانی ایمیل معتبر وارد کنید.")).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
  });
});
