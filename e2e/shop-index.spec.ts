import { expect, type Page, test } from "@playwright/test";

/** The shop's Index (D-037): a typographic list with a print that swings to the line in focus. */

const plate = (page: Page, n: number) => page.locator(".shop-plate").nth(n - 1);

test.describe("Shop index", () => {
  test("opens on the list: title, count numeral and the first products above the fold", async ({
    page,
  }) => {
    await page.goto("/en/shop");
    await expect(page.getByRole("heading", { level: 1, name: "Shop" })).toBeVisible();
    await expect(page.locator(".shop-numeral")).toHaveText("35");
    await expect(page.locator(".shop-numeral")).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByText("35 products")).toBeVisible();
    const first = page.getByRole("article").first();
    await expect(first).toBeVisible();
    const box = await first.boundingBox();
    expect(box?.y ?? Infinity).toBeLessThan(640);
  });

  test("pointing at a line swings that product's print into view", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "index is for wide pointer screens");
    await page.goto("/en/shop");
    await expect(plate(page, 1)).toHaveAttribute("data-state", "on");
    await expect(page.getByText("Plate 1 of 12")).toBeVisible();

    await page.getByRole("article").nth(3).hover();
    await expect(plate(page, 4)).toHaveAttribute("data-state", "on");
    await expect(plate(page, 1)).toHaveAttribute("data-state", "past");
    await expect(plate(page, 9)).toHaveAttribute("data-state", "next");
    await expect(page.getByText("Plate 4 of 12")).toBeVisible();
  });

  test("keyboard focus drives the print too, and lines are plain links", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "index is for wide pointer screens");
    await page.goto("/en/shop");
    const link = page.getByRole("article").nth(5).getByRole("link").first();
    await link.focus();
    await expect(plate(page, 6)).toHaveAttribute("data-state", "on");
    await expect(link).toHaveAttribute("href", /\/product\//);
  });

  test("a shorter list after filtering still has a print on show", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "index is for wide pointer screens");
    await page.goto("/en/shop");
    await page.getByRole("article").nth(9).hover();
    await expect(plate(page, 10)).toHaveAttribute("data-state", "on");
    await page
      .getByRole("navigation", { name: "Categories" })
      .getByRole("link", { name: "Shoes" })
      .click();
    await expect(page.getByText("5 products")).toBeVisible();
    await expect(page.locator('.shop-plate[data-state="on"]')).toHaveCount(1);
    await expect(page.getByText("Plate 5 of 5")).toBeVisible();
  });

  test("category links filter inside the shop and mark the current one", async ({ page }) => {
    await page.goto("/en/shop");
    const bar = page.getByRole("navigation", { name: "Categories" });
    await expect(bar.getByRole("link", { name: "All" })).toHaveAttribute("aria-current", "page");
    await bar.getByRole("link", { name: "Shoes" }).click();
    await expect(page).toHaveURL(/category=shoes/);
    await expect(page.getByText("5 products")).toBeVisible();
    await expect(bar.getByRole("link", { name: "Shoes" })).toHaveAttribute("aria-current", "page");
  });

  test("the filter drawer holds the facets as links and applies them through the URL", async ({
    page,
  }) => {
    await page.goto("/en/shop");
    await page.getByRole("button", { name: "Filters" }).click();
    const drawer = page.getByRole("dialog", { name: "Filters" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("link", { name: "M", exact: true }).click();
    await expect(page).toHaveURL(/size=M/);
    await drawer.getByRole("button", { name: /^Show / }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole("link", { name: "Remove filter: M" })).toBeVisible();
  });

  test("small screens and touch keep the plain grid", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "phone only");
    await page.goto("/en/shop");
    await expect(page.locator(".shop-index-only")).toBeHidden();
    await expect(page.getByRole("article").first()).toBeVisible();
    const [scrollWidth, innerWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.innerWidth,
    ]);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });

  test("reduced motion: prints cross-fade, nothing turns", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "index is for wide pointer screens");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/shop");
    const transform = await plate(page, 5).evaluate((el) => getComputedStyle(el).transform);
    expect(transform).toBe("none");
  });

  test("the server HTML carries every row and the first print", async ({ request }) => {
    // Listings stream inside Suspense, so without JavaScript they stay in the hidden stream host
    // until the swap script runs (true of every listing page). What must hold is the markup.
    const html = await (await request.get("/en/shop")).text();
    expect(html.match(/class="shop-row /g)).toHaveLength(12);
    expect(html).toContain('data-state="on"');
    expect(html.match(/data-state="next"/g)).toHaveLength(11);
  });

  test("Persian page mirrors: right-to-left, no sideways scroll", async ({ page }) => {
    await page.goto("/fa/shop");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "فروشگاه" })).toBeVisible();
    await expect(page.locator(".shop-numeral")).toHaveText("۳۵");
    const [scrollWidth, innerWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.innerWidth,
    ]);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });
});
