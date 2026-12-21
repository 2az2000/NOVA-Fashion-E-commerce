import { expect, test } from "@playwright/test";

/** The shop header's category doors and the filter tool (D-046). Everything is URL state. */

test.describe("shop floor", () => {
  test("category doors are the category filter: real links with live counts", async ({ page }) => {
    await page.goto("/en/shop");
    const doors = page.getByRole("navigation", { name: "Shop by category" });
    await expect(doors.getByRole("link")).toHaveCount(7);
    await expect(doors.getByRole("link", { name: /^All/ })).toHaveAttribute("aria-current", "true");

    await doors.getByRole("link", { name: /^Hoodies/ }).click();
    await expect(page).toHaveURL(/category=hoodies/);
    await expect(page.getByText("4 products")).toBeVisible();
    await expect(doors.getByRole("link", { name: /^Hoodies/ })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // Doors count against the other filters: nothing in XXL is a shoe, so that door goes inert.
    await page.goto("/en/shop?size=XXL");
    await expect(doors.getByRole("link", { name: /^Shoes/ })).toHaveCount(0);
    await expect(doors.getByText("Shoes")).toBeVisible();
  });

  test("the catalogue size counts up in the title coin and stays readable", async ({ page }) => {
    await page.goto("/en/shop");
    await expect(page.getByText("35 pieces in the catalogue")).toBeAttached();
    await expect(page.getByRole("heading", { level: 1, name: "Shop" })).toBeVisible();
  });

  test("active filters are chips with one-tap removal and a Clear all", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/en/shop?category=hoodies&size=M&stock=1");
    if (!isMobile) {
      const rail = page.getByRole("complementary", { name: "Filters" });
      await expect(rail.getByText("3 filters on")).toBeVisible();
      await rail.getByRole("link", { name: "Remove filter: M" }).click();
      await expect(page).not.toHaveURL(/size=M/);
      await rail.getByRole("link", { name: "Clear all" }).click();
      await expect(page).toHaveURL(/\/en\/shop$/);
      await expect(page.getByText("35 products")).toBeVisible();
    } else {
      // Phones: the chips sit under the toolbar.
      await page.getByRole("link", { name: "Remove filter: M" }).click();
      await expect(page).not.toHaveURL(/size=M/);
    }
  });

  test("the price range follows the keyboard into the URL", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop rail; the sheet renders the same control");
    await page.goto("/en/shop");
    const min = page.getByRole("slider", { name: "Minimum price" });
    await min.focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/min=\d+/);
    await expect(page.getByRole("link", { name: /^Remove filter: / }).first()).toBeVisible();
  });

  test("filter groups collapse and stay collapsed while filtering", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop rail");
    await page.goto("/en/shop");
    const rail = page.getByRole("complementary", { name: "Filters" });
    const group = rail.locator("details", { hasText: "Colour" }).first();
    await group.locator("summary").click();
    await expect(group).not.toHaveAttribute("open", "");
    await rail.getByRole("link", { name: "M", exact: true }).click();
    await expect(page).toHaveURL(/size=M/);
    await expect(group).not.toHaveAttribute("open", "");
  });

  test("phones: the filter sheet applies live and closes with the apply bar", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "bottom sheet is the phone control");
    await page.goto("/en/shop");
    await page.getByRole("button", { name: "Filters" }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("link", { name: /^Hoodies/ }).click();
    await expect(page).toHaveURL(/category=hoodies/);
    await expect(sheet.getByRole("button", { name: "Show 4 products" })).toBeVisible();
    await sheet.getByRole("button", { name: "Show 4 products" }).click();
    await expect(sheet).toBeHidden();
  });

  test("Persian: doors and counters are localised and mirrored", async ({ page }) => {
    await page.goto("/fa/shop");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("navigation", { name: "خرید بر اساس دسته" })).toBeVisible();
    await expect(page.getByText("۳۵ قطعه در کاتالوگ")).toBeAttached();
  });
});
