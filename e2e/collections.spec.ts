import { expect, type Locator, test } from "@playwright/test";

/** The collections index (D-035): a four-layer scroll parallax header and compact chapters. */

const offset = (layer: Locator) =>
  layer.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);

test.describe("Collections index", () => {
  test("the header layers part at four depths as the page scrolls", async ({ page }) => {
    await page.goto("/en/collections");
    const layers = page.locator(".parallax-hero .parallax-layer");
    await expect(layers).toHaveCount(4);
    await expect(page.getByRole("heading", { level: 1, name: "Collections" })).toBeVisible();

    // DOM order is depth 1, 2, 4 (inside the photo wrapper), then 3 (the title).
    const far = layers.nth(0);
    const mid = layers.nth(1);
    const near = layers.nth(2);
    const title = layers.nth(3);
    for (const layer of [far, mid, title, near]) expect(await offset(layer)).toBeCloseTo(0, 0);

    await page.evaluate(() => window.scrollTo(0, 500));
    await expect.poll(() => offset(far)).toBeGreaterThan(100);
    const a = await offset(far);
    const b = await offset(mid);
    const c = await offset(title);
    const d = await offset(near);
    // The farther the layer, the further it slides, so the near layers keep pace with the page.
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
    expect(c).toBeGreaterThan(d);
    expect(d).toBeGreaterThan(0);
  });

  test("stands still under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/collections");
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(300);
    const layers = page.locator(".parallax-hero .parallax-layer");
    for (let i = 0; i < 4; i++) expect(await offset(layers.nth(i))).toBe(0);
    await expect(page.getByRole("heading", { level: 1, name: "Collections" })).toBeVisible();
  });

  test("chapters are compact and the index jumps to one", async ({ page }, testInfo) => {
    await page.goto("/en/collections");
    const first = page.locator("#autumn-edit");
    const box = await first.boundingBox();
    if (testInfo.project.name === "desktop") expect(box?.height ?? Infinity).toBeLessThan(620);
    await page
      .getByRole("link", { name: /Leather Goods/ })
      .first()
      .click();
    await expect(page).toHaveURL(/#leather-goods/);
    await expect(page.locator("#leather-goods")).toBeInViewport();
  });

  test("never scrolls sideways, in either language", async ({ page }) => {
    for (const url of ["/en/collections", "/fa/collections"]) {
      await page.goto(url);
      const [scrollWidth, innerWidth] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    }
  });

  test("Persian page is right-to-left with the title in place", async ({ page }) => {
    await page.goto("/fa/collections");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "کالکشن‌ها" })).toBeVisible();
  });
});
