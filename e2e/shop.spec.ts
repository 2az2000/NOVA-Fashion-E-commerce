import { expect, test } from "@playwright/test";

/** Catalogue flows (FR-3, FR-4, docs/ROUTES_AND_FLOWS.md F1–F3). Filters are URL state. */

test.describe("catalogue", () => {
  test("lists products with pagination", async ({ page }) => {
    await page.goto("/en/shop");
    await expect(page.getByRole("heading", { level: 1, name: "Shop" })).toBeVisible();
    await expect(page.getByText("30 products")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Pages" })).toBeVisible();
    await page.getByRole("link", { name: "Page 2" }).click();
    await expect(page).toHaveURL(/page=2/);
  });

  test("filters combine through the URL and can be removed", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop rail; the mobile sheet renders the same links");
    await page.goto("/en/shop/hoodies");
    await expect(page.getByText("5 products")).toBeVisible();

    const rail = page.getByRole("complementary", { name: "Filters" });
    await rail.getByRole("link", { name: /Void/ }).click();
    await expect(page).toHaveURL(/color=void/);
    await rail.getByRole("link", { name: "M", exact: true }).click();
    await expect(page).toHaveURL(/size=M/);
    await expect(page).toHaveURL(/color=void/);

    const chip = page.getByRole("link", { name: "Remove filter: M" });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page).not.toHaveURL(/size=M/);
  });

  test("sort is reflected in the URL", async ({ page }) => {
    await page.goto("/en/shop");
    await page.getByLabel("Sort by").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.getByRole("article").first()).toContainText("Rib Beanie");
  });

  test("garbage params are ignored, not fatal", async ({ page }) => {
    const response = await page.goto("/en/shop?sort=evil&page=-4&size=%3Cb%3E&min=abc");
    expect(response?.status()).toBe(200);
    await expect(page.getByText("30 products")).toBeVisible();
  });

  test("unknown category and collection render the 404 and are not indexable", async ({ page }) => {
    // Status stays 200: partial prerendering flushes the shell before notFound() (D-026).
    for (const url of ["/en/shop/kimonos", "/en/collections/nope"]) {
      await page.goto(url);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing in this hall.");
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
        "content",
        /noindex/,
      );
    }
  });

  test("Persian catalogue is translated and right-to-left", async ({ page }) => {
    await page.goto("/fa/shop/shoes");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "کفش" })).toBeVisible();
    await expect(page.getByText("۵ محصول")).toBeVisible();
  });

  test("collections index opens a collection", async ({ page }) => {
    await page.goto("/en/collections");
    await page.getByRole("link", { name: "View Essentials" }).click();
    await expect(page).toHaveURL(/\/en\/collections\/essentials/);
    await expect(page.getByRole("heading", { level: 1, name: "Essentials" })).toBeVisible();
  });

  test("search finds by name and reports empty results honestly", async ({ page }) => {
    await page.goto("/en/search");
    await page.getByLabel("Search products").fill("monolith");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/q=monolith/);
    await expect(page.getByRole("article").first()).toContainText("Monolith Hoodie");

    await page.goto("/en/search?q=zzzzqx");
    await expect(page.getByRole("heading", { name: "Nothing matches." })).toBeVisible();
  });
});

test.describe("variants and bag", () => {
  test("a sold-out product cannot be added", async ({ page }) => {
    await page.goto("/en/shop/accessories?sort=price-asc");
    await page.getByRole("button", { name: "Quick view: Rib Beanie" }).click();
    const dialog = page.getByRole("dialog", { name: "Rib Beanie" });
    await expect(dialog.getByRole("button", { name: "Sold out" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Add Rib Beanie, Ash to bag" })).toHaveCount(0);
  });

  test("quick add works for an unambiguous one-size product and persists", async ({ page }) => {
    await page.goto("/en/shop/accessories");
    const bagButton = page.getByRole("button", { name: "Bag, 1 item" });
    await expect(async () => {
      await page.getByRole("button", { name: "Add Field Tote, Bone to bag" }).click();
      await expect(bagButton).toBeVisible({ timeout: 1000 });
    }).toPass();

    await page.reload();
    await expect(bagButton).toBeVisible();
    // The header hides on scroll down; a reload restores the scroll position.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await bagButton.click();
    const bag = page.getByRole("dialog", { name: /bag/i });
    await expect(bag).toContainText("Field Tote");
    await expect(bag).toContainText("$150");
    await expect(bag).toContainText("away from free standard shipping");
  });

  test("the milestone-1 bag migrates to the variant cart", async ({ page }) => {
    await page.goto("/en/shop");
    await page.evaluate(() => {
      localStorage.removeItem("nova.cart.v2");
      localStorage.setItem(
        "nova.bag.v1",
        JSON.stringify({
          state: {
            lines: [{ productId: "prd_n02", colorId: "graphite", sizeId: "S", quantity: 1 }],
          },
          version: 1,
        }),
      );
    });
    await page.reload();
    const bagButton = page.getByRole("button", { name: "Bag, 1 item" });
    await expect(bagButton).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("nova.bag.v1"))).toBeNull();
  });

  test("the wishlist toggle persists", async ({ page }) => {
    await page.goto("/en/shop/shoes");
    const save = page.getByRole("button", { name: "Save Null Runner to wishlist" });
    await save.click();
    const remove = page.getByRole("button", { name: "Remove Null Runner from wishlist" });
    await expect(remove).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(remove).toBeVisible();
  });
});

test("inner pages show the header immediately (intro script is homepage-only)", async ({
  page,
}) => {
  await page.goto("/en/shop");
  await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.+/);
  await expect(page.getByRole("link", { name: /back to top/ })).toBeVisible();
});
