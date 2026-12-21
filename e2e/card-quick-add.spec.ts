import { expect, test } from "@playwright/test";

/** The product card (D-044): tinted tile, size tray, colour swap, heart, stickers. */

test.describe("Product card", () => {
  test.skip(({ isMobile }) => isMobile, "pointer behaviour; touch has its own spec below");

  test("choose a size, then add: it goes to the bag and a sold-out size cannot be chosen", async ({
    page,
  }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const tray = card.getByRole("group", { name: "Choose a size: Drape Trench Coat" });

    await card.hover();
    // N-01 is sold out in XL (docs/DATA_MODEL.md mock stock).
    await expect(tray.getByRole("button", { name: "XL — sold out" })).toBeDisabled();
    // Nothing is added until a size is chosen.
    await expect(tray.getByRole("button", { name: "Select a size" })).toBeVisible();

    const bag = page.getByRole("button", { name: "Bag, 1 item" });
    await expect(async () => {
      await card.hover();
      await tray.getByRole("button", { name: "M", exact: true }).click();
      await tray.getByRole("button", { name: "Add to bag · M" }).click({ timeout: 1000 });
      await expect(bag).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(tray.getByRole("button", { name: "Added" })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await bag.click();
    const sheet = page.getByRole("dialog", { name: /bag/i });
    await expect(sheet).toContainText("Drape Trench Coat");
    await expect(sheet).toContainText("Camel / M");
  });

  test("keyboard focus raises the tray and quick view stays one key away", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const quickView = card.getByRole("button", { name: "Quick view: Drape Trench Coat" });
    await quickView.focus();
    await expect
      .poll(() =>
        card
          .getByRole("group", { name: "Choose a size: Drape Trench Coat" })
          .evaluate((el) => getComputedStyle(el).opacity),
      )
      .toBe("1");
    await quickView.press("Enter");
    await expect(page.getByRole("dialog", { name: "Drape Trench Coat" })).toBeVisible();
  });

  test("the tray reads in Persian and the page never scrolls sideways", async ({ page }) => {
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

  test("the card tilts toward the pointer and settles flat again", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const tilt = card.locator(".pc-tilt");
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.2, { steps: 6 });
    await expect
      .poll(() => tilt.evaluate((el) => getComputedStyle(el).transform))
      .toMatch(/^matrix3d\(/);
    await page.mouse.move(2, 2);
    await expect
      .poll(() => card.evaluate((el) => el.style.getPropertyValue("--lift")))
      .toBe("0.000");
  });

  test("hover shows the second photograph", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    const second = card.locator(".pc-img-b");
    await expect(second).toHaveCSS("opacity", "0");
    await card.hover();
    await expect.poll(() => second.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("choosing another colour retints the card and swaps the photograph", async ({ page }) => {
    await page.goto("/en/shop");
    const card = page.locator("article").filter({ hasText: "Garment-Dyed Hoodie" });
    const tone = () => card.evaluate((el) => getComputedStyle(el).getPropertyValue("--tone"));
    const before = await tone();
    await expect(async () => {
      await card.getByRole("button", { name: "Colour: Blush" }).click();
      await expect(card.locator("img").first()).toHaveAttribute("src", /blush/, { timeout: 1000 });
    }).toPass();
    await expect.poll(tone).not.toBe(before);
  });

  test("saving a piece bursts its heart once, and a reload does not burst it again", async ({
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
    await expect(card.locator("button[data-burst='true']")).toHaveCount(1);
    await page.reload();
    const saved = page
      .locator("article")
      .filter({ hasText: "Garment-Dyed Hoodie" })
      .getByRole("button", { name: "Remove Garment-Dyed Hoodie from wishlist" });
    await expect(saved).toBeVisible();
    await expect(saved).not.toHaveAttribute("data-burst", "true");
  });

  test("a sold-out piece wears a sticker, recedes and offers no tray", async ({ page }) => {
    await page.goto("/en/shop/accessories");
    const card = page.locator("article").filter({ hasText: "Drawstring Pouch" });
    await expect(card.locator(".pc-sticker", { hasText: "Sold out" })).toBeVisible();
    await expect(card).toHaveAttribute("data-sold-out", "true");
    await expect(card.getByRole("group", { name: /Choose a size/ })).toHaveCount(0);
  });
});

test.describe("Product card on touch", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("the + opens the tray and the card stays flat", async ({ page }) => {
    await page.goto("/en/shop/jackets");
    const card = page.locator("article").filter({ hasText: "Drape Trench Coat" });
    await card.getByRole("button", { name: "Choose a size: Drape Trench Coat" }).tap();
    await expect(card).toHaveAttribute("data-open", "true");
    await expect(card.getByRole("button", { name: "Select a size" })).toBeVisible();
    expect(await card.locator(".pc-tilt").evaluate((el) => getComputedStyle(el).transform)).toBe(
      "none",
    );
    await card.getByRole("button", { name: "Close size picker" }).tap();
    await expect(card).not.toHaveAttribute("data-open", "true");
  });
});
