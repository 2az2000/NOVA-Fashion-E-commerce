import { expect, test } from "@playwright/test";

/** The store header (D-050): current page, photograph panels, scroll behaviour, the phone menu. */

test.describe("header", () => {
  test("the current page is marked in the navigation", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop navigation");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await page.goto("/en/collections");
    await expect(nav.getByRole("link", { name: "Collections" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.goto("/en/shop?sort=newest");
    await expect(nav.getByRole("link", { name: "New in" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Shop", exact: true })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("Shop opens a panel of category photographs on hover and keyboard focus; Escape closes it", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "desktop navigation");
    await page.goto("/en/collections");
    const nav = page.getByRole("navigation", { name: "Primary" });
    const shop = nav.getByRole("link", { name: "Shop", exact: true });
    const panel = nav.getByRole("group", { name: "Shop categories" });
    // Not rendered, so not in the tab order, until first opened.
    await expect(panel).toHaveCount(0);

    await expect(async () => {
      await shop.hover();
      await expect(panel).not.toHaveAttribute("inert", "", { timeout: 800 });
    }).toPass();
    await expect(panel.getByRole("link", { name: "Jackets" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.mouse.move(700, 600);
    await expect(panel).toHaveAttribute("inert", "");

    await shop.focus();
    await expect(panel).not.toHaveAttribute("inert", "");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveAttribute("inert", "");
    await expect(shop).toBeFocused();
  });

  test("compacts after a little scroll, hides going down and returns going up", async ({
    page,
  }) => {
    await page.goto("/en/shop");
    const header = page.locator("header.hd");
    await expect(header).toHaveAttribute("data-solid", "false");
    await page.mouse.wheel(0, 200);
    await expect(header).toHaveAttribute("data-solid", "true");
    await expect(header).toHaveAttribute("data-hidden", "false");
    await page.mouse.wheel(0, 1200);
    await expect(header).toHaveAttribute("data-hidden", "true");
    await page.mouse.wheel(0, -300);
    await expect(header).toHaveAttribute("data-hidden", "false");
  });

  test("the phone menu lists the sections and the categories, and a link closes it", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "phone menu");
    await page.goto("/en/collections");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog");
    await expect(menu.getByRole("link", { name: /Collections/ })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Jackets" })).toBeVisible();
    await expect(menu.getByRole("link", { name: /Language: فارسی/ })).toBeVisible();
    await menu.getByRole("link", { name: "Jackets" }).click();
    await expect(page).toHaveURL(/\/en\/shop\/jackets/, { timeout: 15_000 });
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("Persian header is right-to-left with Persian labels", async ({ page, isMobile }) => {
    await page.goto("/fa/shop");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    if (isMobile) {
      await expect(page.getByRole("button", { name: "منو" })).toBeVisible();
    } else {
      const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
      await expect(nav.getByRole("link", { name: "فروشگاه" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
  });
});

test("narrow phones: nothing is wider than the screen and the wordmark stays on one line", async ({
  page,
}) => {
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ["/en", "/fa", "/en/shop", "/fa/shop"]) {
      await page.goto(path);
      const mark = page.locator("header .hd-brand span[dir=ltr]");
      await expect(mark).toBeVisible();
      expect((await mark.boundingBox())!.height, `${path} at ${width}`).toBeLessThan(44);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});
