import { expect, test } from "@playwright/test";

/** "My size" and the category tabs on the shop. */

test.describe("My size", () => {
  test("the saved size is remembered, steps back pieces that are out of it and leads the strip", async ({
    page,
  }) => {
    await page.goto("/en/shop");
    const ruler = page.getByRole("region", { name: "My size" });
    const trench = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    await expect(trench).toBeVisible();

    // N-01 has no XL in stock; the rule answers on the card.
    await expect(async () => {
      await ruler.getByRole("button", { name: "Size XL" }).click();
      await expect(ruler.getByRole("button", { name: "Size XL" })).toHaveAttribute(
        "aria-pressed",
        "true",
        { timeout: 1000 },
      );
    }).toPass();
    await expect(trench.getByText("Not in XL")).toBeVisible();
    await expect(trench).toHaveAttribute("data-fit", "out");

    await ruler.getByRole("button", { name: "Size M" }).click();
    await expect(trench.getByText("Not in XL")).toHaveCount(0);
    await expect(trench).toHaveAttribute("data-fit", "fits");

    // It survives a reload (kept on this device).
    await page.reload();
    await expect(ruler.getByRole("button", { name: "Size M" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(trench).toHaveAttribute("data-fit", "fits");
  });

  test("Only in M is a real link, and Forget clears the size", async ({ page }) => {
    await page.goto("/en/shop");
    const ruler = page.getByRole("region", { name: "My size" });
    await expect(async () => {
      await ruler.getByRole("button", { name: "Size M" }).click();
      await expect(ruler.getByRole("link", { name: "Only in M" })).toBeVisible({ timeout: 1000 });
    }).toPass();
    await ruler.getByRole("link", { name: "Only in M" }).click();
    await expect(page).toHaveURL(/size=M/);
    await expect(
      page.getByRole("region", { name: "My size" }).getByRole("link", { name: /show all/ }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Forget my size" }).click();
    await expect(
      page.getByRole("region", { name: "My size" }).getByText("Choose your size once"),
    ).toBeVisible();
  });

  test("reads in Persian and never scrolls the page sideways", async ({ page }) => {
    await page.goto("/fa/shop");
    await expect(page.getByRole("region", { name: "سایز من" })).toBeVisible();
    const [scrollWidth, innerWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.innerWidth,
    ]);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });
});

test.describe("Category tabs", () => {
  test("filter inside the shop through the URL and mark the current one", async ({ page }) => {
    await page.goto("/en/shop");
    const tabs = page.getByRole("navigation", { name: "Categories" });
    await expect(tabs.getByRole("link", { name: /^All/ })).toHaveAttribute("aria-current", "page");
    await tabs.getByRole("link", { name: /^Hoodies/ }).click();
    await expect(page).toHaveURL(/category=hoodies/);
    await expect(
      page.getByRole("navigation", { name: "Categories" }).getByRole("link", { name: /^Hoodies/ }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.locator("article").first()).toContainText(/hoodie/i);
  });

  test("category pages keep their own header and no tabs", async ({ page }) => {
    await page.goto("/en/shop/shoes");
    await expect(page.getByRole("navigation", { name: "Categories" })).toHaveCount(0);
  });
});
