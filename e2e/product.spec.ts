import { expect, type Page, test } from "@playwright/test";

/** Product page (FR-3, docs/ROUTES_AND_FLOWS.md F2). Unavailable variants can never be added. */

const PARKA = "/en/product/n01-drape-trench-coat";

/** Sizes are visually-hidden radios inside labels. Retries until hydration attached handlers. */
async function pickSize(page: Page, size: string, expectedButton: RegExp) {
  await expect(async () => {
    // force: Playwright refuses aria-disabled controls; sold-out sizes are selectable by design.
    await page
      .locator("label", { has: page.locator(`input[value="${size}"]`) })
      .click({ force: true });
    await expect(page.getByRole("button", { name: expectedButton })).toBeVisible({ timeout: 1000 });
  }).toPass();
}

test.describe("product page", () => {
  test("opens from a card and shows product details", async ({ page }) => {
    await page.goto("/en/shop/hoodies");
    await page.getByRole("link", { name: "Garment-Dyed Hoodie", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/product\/n07-garment-dyed-hoodie/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Garment-Dyed Hoodie" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Hoodies");
    await expect(page.getByRole("heading", { name: "More from the rail" })).toBeVisible();
    await expect(page.getByText("Sample photography, cut out and hung for display.")).toBeVisible();
  });

  test("the rail heading is Persian on /fa", async ({ page }) => {
    await page.goto("/fa/product/n07-garment-dyed-hoodie");
    await expect(page.getByRole("heading", { name: "از جالباسی بیشتر ببینید" })).toBeVisible();
    await expect(page.getByText("عکس‌های نمونه، بریده‌شده و برای نمایش آویزان‌شده.")).toBeVisible();
  });

  test("requires a size, then adds the variant and opens the bag", async ({ page }) => {
    await page.goto(PARKA);
    await expect(page.getByRole("button", { name: "Select a size" })).toBeDisabled();
    await pickSize(page, "M", /^Add to bag$/);
    await page.getByRole("button", { name: "Add to bag" }).click();
    const bag = page.getByRole("dialog", { name: /bag/i });
    await expect(bag).toContainText("Drape Trench Coat");
    await expect(bag).toContainText("$480");
  });

  test("a sold-out size cannot be added", async ({ page }) => {
    await page.goto(PARKA);
    await pickSize(page, "XL", /^Sold out$/);
    await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  test("changing colour updates the gallery and the URL", async ({ page }) => {
    await page.goto("/en/product/n07-garment-dyed-hoodie");
    await expect(async () => {
      await page.locator("label", { has: page.locator('input[value="blush"]') }).click();
      await expect(page).toHaveURL(/color=blush/, { timeout: 1000 });
    }).toPass();
    await expect(page.getByRole("img", { name: /in Blush, front view/ }).first()).toBeAttached();
  });

  test("the gallery exposes every view and an accessible zoom", async ({ page, isMobile }) => {
    await page.goto(PARKA);
    if (!isMobile) {
      await expect(page.getByRole("button", { name: "Show Detail image" })).toBeVisible();
    }
    const zoom = page.getByRole("button", { name: "Zoom image" }).locator("visible=true").first();
    await expect(async () => {
      await zoom.click();
      await expect(page.getByRole("dialog", { name: /enlarged image/ })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
  });

  test("size guide opens as a data table", async ({ page }) => {
    await page.goto(PARKA);
    await expect(async () => {
      await page.getByRole("button", { name: "Size guide" }).click();
      await expect(page.getByRole("dialog", { name: /size guide/i })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    await expect(page.getByRole("columnheader", { name: "Chest" })).toBeVisible();
  });

  test("reviews are labelled as samples and never reach structured data", async ({ page }) => {
    await page.goto(PARKA);
    await expect(page.getByText(/Sample reviews/)).toBeVisible();
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(jsonLd ?? "{}");
    expect(data["@type"]).toBe("Product");
    expect(data.offers.price).toBe("480.00");
    expect(data.aggregateRating).toBeUndefined();
    expect(data.review).toBeUndefined();
  });

  test("sample photography is disclosed and no illustration remains", async ({ page }) => {
    await page.goto("/en/product/n11-white-crew-tee");
    await expect(
      page.getByText("Sample photography (Pexels), shown for this prototype."),
    ).toBeVisible();
    await expect(page.locator("[data-placeholder]")).toHaveCount(0);
    await expect(page.locator("main img:visible").first()).toBeVisible();
  });

  test("recently viewed lists the previous product", async ({ page }) => {
    await page.goto("/en/product/n01-drape-trench-coat");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("nova.recent.v1")))
      .toContain("prd_n01");
    await page.goto("/en/product/n24-canvas-tote");
    await expect(page.getByRole("heading", { name: "Recently viewed" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Drape Trench Coat", exact: true })).toBeVisible();
  });

  test("Persian product page is translated and right-to-left", async ({ page }) => {
    await page.goto("/fa/product/n07-garment-dyed-hoodie");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(
      page.getByRole("heading", { level: 1, name: "Garment-Dyed Hoodie" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "یک سایز انتخاب کنید" })).toBeDisabled();
    await expect(page.getByText("رنگ نرم و شسته")).toBeVisible();
  });

  test("an unknown product renders the 404", async ({ page }) => {
    await page.goto("/en/product/does-not-exist");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This page could not be found.",
    );
  });
});
