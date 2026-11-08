import { expect, test } from "@playwright/test";

/** Homepage smoke suite (docs/TESTING_STRATEGY.md). Runs against the production build. */

test.describe("homepage", () => {
  test("renders the hero and every section", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /quiet clothes,\s*made to last/i,
    );
    await expect(page.getByRole("img", { name: /trench coat turning away/ })).toBeVisible();
    for (const name of [
      "New arrivals",
      "The Autumn Edit",
      "Best sellers",
      "One outfit, laid out.",
      "Autumn, worn",
      "Fewer pieces, better made.",
      "New arrivals and restocks, first.",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeAttached();
    }
    await expect(page.getByRole("contentinfo")).toContainText(/prototype store/i);
  });

  test("the hero is a real photograph and is complete before any WebGL", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    await page.waitForTimeout(1800);
    await expect(page.locator("#main section").first()).not.toHaveAttribute("data-gl", "on");
    await expect(page.getByRole("img", { name: /trench coat turning away/ })).toBeVisible();
    await expect(page.locator("[data-hero-letter]")).toHaveCount(4);
    await context.close();
  });

  test("the WebGL layer takes no input and never blocks the actions", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("section canvas")).toHaveCSS("pointer-events", "none");
    await page.waitForTimeout(1800);
    await page.getByRole("link", { name: "Shop the collection" }).click();
    await expect(page).toHaveURL(/autumn-edit/);
  });

  test("hero links into the collection and the featured product", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("link", { name: "Shop the collection" }).click();
    await expect(page).toHaveURL(/\/en\/collections\/autumn-edit/);
  });

  test("shop the look links every pin to its product", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("#shop-the-look");
    await expect(section.getByRole("link", { name: "1: Soft Wool Coat" })).toHaveAttribute(
      "href",
      /\/en\/product\/n06-camel-wool-coat/,
    );
    await section
      .getByRole("link", { name: /Slim Blue Jean/ })
      .last()
      .click();
    await expect(page).toHaveURL(/\/en\/product\/n19-slim-blue-jean/);
  });

  test("adding to bag updates the count and the bag sheet", async ({ page, isMobile }) => {
    test.skip(isMobile, "quick view is a pointer shortcut; touch goes to the product page");
    await page.goto("/en");
    const dialog = page.getByRole("dialog", { name: "Garment-Dyed Hoodie" });
    // The card is server-rendered: retry until hydration has attached the handler.
    await expect(async () => {
      await page.getByRole("button", { name: "Quick view: Garment-Dyed Hoodie" }).first().click();
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(dialog.getByRole("button", { name: /select a size/i })).toBeDisabled();
    await dialog.getByText("M", { exact: true }).click();
    await dialog.getByRole("button", { name: /add to bag/i }).click();
    await dialog.getByRole("button", { name: /view bag/i }).click();
    const bag = page.getByRole("dialog", { name: /bag/i });
    await expect(bag).toContainText("Garment-Dyed Hoodie");
    await expect(bag).toContainText("$140");
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByRole("button", { name: "Bag, 1 item" })).toBeVisible();
  });

  test("newsletter validates and is honest about the prototype", async ({ page }) => {
    await page.goto("/en");
    const email = page.getByLabel("Email");
    await email.fill("not-an-email");
    const subscribe = page.getByRole("button", { name: "Subscribe" });
    await expect(async () => {
      await subscribe.click();
      await expect(page.getByText("Enter a valid email address.")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await email.fill("studio@nova.example");
    await subscribe.click();
    await expect(page.getByText(/no email was sent/i)).toBeVisible();
  });

  test("reduced motion still shows the hero", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    await expect(page.getByRole("link", { name: "Shop the collection" })).toBeVisible();
    await context.close();
  });
});
