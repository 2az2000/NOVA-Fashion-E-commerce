import { expect, test } from "@playwright/test";

/** The size strip on a product card (pointer devices): pick a size, it goes to the bag. */

test.describe("Card size strip", () => {
  test.skip(({ isMobile }) => isMobile, "the strip is a pointer shortcut; touch goes to the page");

  test("a size goes straight to the bag and a sold-out size cannot be chosen", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const sizes = card.getByRole("list", { name: "Size" });

    await card.hover();
    // N-01 is sold out in XL (docs/DATA_MODEL.md mock stock).
    await expect(sizes.getByRole("button", { name: "XL — sold out" })).toBeDisabled();

    const bag = page.getByRole("button", { name: "Bag, 1 item" });
    await expect(async () => {
      await card.hover();
      await sizes
        .getByRole("button", { name: "Add Drape Trench Coat, Camel, size M to bag" })
        .click();
      await expect(bag).toBeVisible({ timeout: 1000 });
    }).toPass();

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await bag.click();
    const sheet = page.getByRole("dialog", { name: /bag/i });
    await expect(sheet).toContainText("Drape Trench Coat");
    await expect(sheet).toContainText("Camel / M");
  });

  test("keyboard focus raises the strip and quick view stays one key away", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const quickView = card.getByRole("button", { name: "Quick view: Drape Trench Coat" });
    await quickView.focus();
    await expect(card.getByRole("list", { name: "Size" })).toBeVisible();
    await expect
      .poll(() =>
        card
          .getByRole("list", { name: "Size" })
          .evaluate((el) => getComputedStyle(el.parentElement as HTMLElement).opacity),
      )
      .toBe("1");
    await quickView.press("Enter");
    await expect(page.getByRole("dialog", { name: "Drape Trench Coat" })).toBeVisible();
  });

  test("the strip reads in Persian and never scrolls the page sideways", async ({ page }) => {
    await page.goto("/fa/shop/jackets");
    const card = page.locator("article").first();
    await card.hover();
    await expect(card.getByRole("list", { name: "سایز" })).toBeVisible();
    const [scrollWidth, innerWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.innerWidth,
    ]);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });

  test("hover turns the photograph over to the second one", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const turn = card.locator("[data-card-turn]");
    expect(await turn.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await card.hover();
    // rotateY(180deg): the first matrix element is -1.
    await expect
      .poll(() => turn.evaluate((el) => getComputedStyle(el).transform))
      .toMatch(/^matrix3d\(-1,/);
  });

  test("choosing another colour swings that colour's photograph in", async ({ page }) => {
    await page.goto("/en/shop");
    const card = page.locator("article").filter({ hasText: "Garment-Dyed Hoodie" });
    const front = card.locator("img").first();
    const before = await front.getAttribute("src");
    await expect(async () => {
      await card.getByRole("button", { name: "Colour: Blush" }).click();
      await expect(card.locator("img").first()).not.toHaveAttribute("src", before ?? "", {
        timeout: 1000,
      });
    }).toPass();
    await expect(card.locator("img").first()).toHaveAttribute("src", /blush/);
  });

  test("saving a piece pops its heart once, and a reload does not pop it again", async ({
    page,
  }) => {
    await page.goto("/en/shop");
    const card = page.locator("article").filter({ hasText: "Garment-Dyed Hoodie" });
    const heart = card.getByRole("button", { name: "Save Garment-Dyed Hoodie to wishlist" });
    await expect(async () => {
      await heart.click();
      await expect(
        card.getByRole("button", { name: "Remove Garment-Dyed Hoodie from wishlist" }),
      ).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(card.locator("svg.heart-pop")).toHaveCount(1);
    await page.reload();
    const saved = page
      .locator("article")
      .filter({ hasText: "Garment-Dyed Hoodie" })
      .getByRole("button", { name: "Remove Garment-Dyed Hoodie from wishlist" });
    await expect(saved).toBeVisible();
    await expect(saved.locator("svg.heart-pop")).toHaveCount(0);
  });

  test("a sold-out piece recedes", async ({ page }) => {
    await page.goto("/en/shop/accessories");
    const card = page.locator("article").filter({ hasText: "Drawstring Pouch" });
    await expect(card.locator("span", { hasText: "Sold out" })).toBeVisible();
    const photo = card.locator("[data-card-turn]").locator("xpath=../..");
    await expect.poll(() => photo.evaluate((el) => getComputedStyle(el).opacity)).toBe("0.6");
  });
});
