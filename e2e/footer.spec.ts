import { expect, type Page, test } from "@playwright/test";

const stage = (page: Page) => page.locator(".fl-stage");

/** Waits for the page to be interactive (the letters lie down off screen), then scrolls to the end. */
async function toFooter(page: Page, path: string) {
  await page.goto(path);
  await expect(stage(page)).toHaveAttribute("data-lying", "");
  await expect(async () => {
    await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: "instant" }));
    await expect(stage(page)).not.toHaveAttribute("data-lying", "", { timeout: 1500 });
  }).toPass();
}

test.describe("footer", () => {
  test("the letters stand up in view and look at the mouse", async ({ page, isMobile }) => {
    await toFooter(page, "/en/shop");
    if (isMobile) return;
    const box = await stage(page).boundingBox();
    if (!box) throw new Error("no letters");
    const look = (letter: number) =>
      page
        .locator(".fl-letter")
        .nth(letter)
        .evaluate((node) => Number((node as HTMLElement).style.getPropertyValue("--look-x")));
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(() => look(0)).toBeGreaterThan(0);
    await expect.poll(() => look(3)).toBeLessThan(0);
  });

  for (const locale of ["en", "fa"]) {
    test(`${locale}: links, disclosure and no sideways scroll`, async ({ page }) => {
      await toFooter(page, `/${locale}/shop`);
      const footer = page.getByRole("contentinfo");
      await expect(footer.locator(`a[href="/${locale}/shop/shoes"]`)).toBeVisible();
      await expect(footer.locator(`a[href="/${locale}/lookbook"]`)).toBeVisible();
      await expect(footer.locator(".ft-note")).toContainText("Pexels");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("back to top goes back to the top", async ({ page }) => {
    await toFooter(page, "/en/shop");
    await page.getByRole("contentinfo").getByRole("link", { name: "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(200);
  });
});
