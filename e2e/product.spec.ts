import { expect, type Page, test } from "@playwright/test";

/** Product page (FR-3, docs/ROUTES_AND_FLOWS.md F2). Unavailable variants can never be added. */

const PARKA = "/en/product/n01-void-shell-parka";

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
    await page.getByRole("link", { name: "Monolith Hoodie", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/product\/n02-monolith-hoodie/);
    await expect(page.getByRole("heading", { level: 1, name: "Monolith Hoodie" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Hoodies");
    await expect(page.getByRole("heading", { name: "You may also like" })).toBeVisible();
  });

  test("requires a size, then adds the variant and opens the bag", async ({ page }) => {
    await page.goto(PARKA);
    await expect(page.getByRole("button", { name: "Select a size" })).toBeDisabled();
    await pickSize(page, "M", /^Add to bag$/);
    await page.getByRole("button", { name: "Add to bag" }).click();
    const bag = page.getByRole("dialog", { name: /bag/i });
    await expect(bag).toContainText("Void Shell Parka");
    await expect(bag).toContainText("$640");
  });

  test("a sold-out size cannot be added", async ({ page }) => {
    await page.goto(`${PARKA}?color=silver`);
    await expect(page.getByText("Colour — Silver")).toBeVisible();
    await pickSize(page, "XL", /^Sold out$/);
    await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  test("changing colour updates the gallery and the URL", async ({ page }) => {
    await page.goto(PARKA);
    await expect(async () => {
      await page.locator("label", { has: page.locator('input[value="graphite"]') }).click();
      await expect(page).toHaveURL(/color=graphite/, { timeout: 1000 });
    }).toPass();
    await expect(page.getByRole("img", { name: /in Graphite, front view/ }).first()).toBeAttached();
  });

  test("the gallery exposes every view and an accessible zoom", async ({ page, isMobile }) => {
    await page.goto(PARKA);
    if (!isMobile) {
      await expect(page.getByRole("button", { name: "Show Back image" })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Show Editorial image" }).first(),
      ).toBeVisible();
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
    expect(data.offers.price).toBe("640.00");
    expect(data.aggregateRating).toBeUndefined();
    expect(data.review).toBeUndefined();
  });

  test("placeholders are disclosed", async ({ page }) => {
    await page.goto("/en/product/n05-axis-boxy-tee");
    await expect(page.locator("[data-placeholder]").first()).toBeAttached();
    await expect(
      page.getByRole("img", { name: /placeholder illustration/ }).first(),
    ).toBeAttached();
  });

  test("recently viewed lists the previous product", async ({ page }) => {
    await page.goto("/en/product/n05-axis-boxy-tee");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("nova.recent.v1")))
      .toContain("prd_n05");
    await page.goto("/en/product/n29-static-low");
    await expect(page.getByRole("heading", { name: "Recently viewed" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Axis Boxy Tee", exact: true })).toBeVisible();
  });

  test("Persian product page is translated and right-to-left", async ({ page }) => {
    await page.goto("/fa/product/n02-monolith-hoodie");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "Monolith Hoodie" })).toBeVisible();
    await expect(page.getByRole("button", { name: "یک سایز انتخاب کنید" })).toBeDisabled();
    await expect(page.getByText("هودی ساختاریافته")).toBeVisible();
  });

  test("an unknown product renders the 404", async ({ page }) => {
    await page.goto("/en/product/does-not-exist");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing in this hall.");
  });
});
