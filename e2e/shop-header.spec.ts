import { expect, type Locator, test } from "@playwright/test";

/** The category header (D-036): the collections parallax, short, with rising cards. The shop itself keeps the plain header (D-038). */

const offset = (layer: Locator) =>
  layer.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);

test.describe("Category header", () => {
  test("the layers part at four depths and the grid is close to the top", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    await expect(page.getByRole("heading", { level: 1, name: "Jackets" })).toBeVisible();
    const layers = page.locator(".parallax-hero-short .parallax-layer");
    await expect(layers).toHaveCount(4);

    // DOM order is depth 1, 2, 4 (inside the photo wrapper), then 3 (the title).
    const far = layers.nth(0);
    const mid = layers.nth(1);
    const near = layers.nth(2);
    const title = layers.nth(3);
    expect(await offset(far)).toBeCloseTo(0, 0);

    await page.evaluate(() => window.scrollTo(0, 200));
    await expect.poll(() => offset(far)).toBeGreaterThan(60);
    const a = await offset(far);
    const b = await offset(mid);
    const c = await offset(title);
    const d = await offset(near);
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
    expect(c).toBeGreaterThan(d);
    expect(d).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollTo(0, 0));
    const first = page
      .getByRole("list")
      .locator("li")
      .filter({ has: page.locator("article") });
    const top = await first.first().boundingBox();
    expect(top?.y ?? Infinity).toBeLessThan(900);
  });

  test("product cards are always readable once in view, and under reduced motion", async ({
    page,
  }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("li.shop-reveal").first();
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/shop/jackets");
    const last = page.locator("li.shop-reveal").last();
    expect(await last.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    const layers = page.locator(".parallax-hero-short .parallax-layer");
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForTimeout(200);
    for (let i = 0; i < 4; i++) expect(await offset(layers.nth(i))).toBe(0);
  });

  test("category pages use the header with their own photographs", async ({ page }) => {
    await page.goto("/en/shop/shoes");
    await expect(page.getByRole("heading", { level: 1, name: "Shoes" })).toBeVisible();
    await expect(page.locator(".parallax-hero-short")).toBeVisible();
    await expect(page.locator(".parallax-hero-short img").first()).toBeAttached();
  });

  test("the shop keeps the plain page header and its cards still rise", async ({ page }) => {
    await page.goto("/en/shop");
    await expect(page.getByRole("heading", { level: 1, name: "Shop" })).toBeVisible();
    await expect(page.locator(".parallax-hero-short")).toHaveCount(0);
    const card = page.locator("li.shop-reveal").first();
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("never scrolls sideways, in either language", async ({ page }) => {
    for (const url of ["/en/shop", "/fa/shop", "/en/shop/jackets", "/fa/shop/shoes"]) {
      await page.goto(url);
      const [scrollWidth, innerWidth] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    }
  });
});
