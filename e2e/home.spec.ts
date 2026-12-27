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
      "Shop by category",
      "The Edit",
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

  test("the category arches link to all six categories", async ({ page }) => {
    await page.goto("/en");
    const arches = page.locator("#categories");
    for (const [name, slug] of [
      ["Jackets", "jackets"],
      ["Hoodies", "hoodies"],
      ["T-shirts", "tshirts"],
      ["Pants", "pants"],
      ["Shoes", "shoes"],
      ["Accessories", "accessories"],
    ]) {
      await expect(arches.getByRole("link", { name: new RegExp("^" + name) })).toHaveAttribute(
        "href",
        new RegExp("/en/shop/" + slug + "$"),
      );
    }
  });

  test("hovering a category name brings its card to the front", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover is a pointer effect; touch drags the row");
    await page.goto("/en");
    const section = page.locator("#categories");
    await section.scrollIntoViewIfNeeded();
    const shoes = section.getByRole("link", { name: "Shoes" });
    // The carousel attaches its handlers on hydration: retry the hover until they are there.
    await expect(async () => {
      await page.mouse.move(0, 0);
      await shoes.hover();
      await expect(shoes).toHaveAttribute("aria-current", "true", { timeout: 1000 });
    }).toPass();
    // Shoes is card 5 of 6: once it is at the front its offset from the centre is zero.
    await expect
      .poll(async () => {
        const raw = await section
          .locator('li[data-index="4"]')
          .evaluate((el) => el.style.getPropertyValue("--x"));
        return Math.abs(Number.parseFloat(raw));
      })
      .toBeLessThan(0.01);
  });

  test("the carousel can be driven without a pointer", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("#categories");
    await section.scrollIntoViewIfNeeded();
    const prev = section.getByRole("button", { name: "Previous category" });
    const next = section.getByRole("button", { name: "Next category" });
    await expect(prev).toBeDisabled();
    // A click before hydration is lost, so retry until one is announced. The announcement is
    // immediate; the turn itself can take over a second on a busy machine, and must not be re-clicked.
    await expect(async () => {
      await next.click();
      await expect(section.getByText(/, \d of 6$/)).toBeAttached({ timeout: 1000 });
    }).toPass();
    await expect(section.getByText("Hoodies, 2 of 6")).toBeAttached();
    await expect(section.getByRole("link", { name: "Hoodies" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await prev.click();
    await expect(section.getByRole("link", { name: "Jackets" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("a card that is not at the front comes forward before it navigates", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "pointer behaviour");
    await page.goto("/en");
    const section = page.locator("#categories");
    await section.scrollIntoViewIfNeeded();
    await section.locator(".flow-stage").evaluate((el) => el.scrollIntoView({ block: "center" }));
    // Wait for the entrance to finish: aiming at cards that are still flying in would miss.
    await expect(section.locator("[data-ready=true]")).toBeAttached();
    await expect(section.getByRole("link", { name: "Jackets" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    // Rotated cards overlap, so aim at a point that really lands on the second card.
    const aimAtSecondCard = () =>
      page.evaluate(() => {
        const card = document.querySelector('#categories li[data-index="1"]');
        if (!card) return null;
        const r = card.getBoundingClientRect();
        for (let fx = 0.2; fx < 1; fx += 0.1) {
          for (let fy = 0.15; fy < 0.7; fy += 0.1) {
            const x = r.left + r.width * fx;
            const y = r.top + r.height * fy;
            if (document.elementFromPoint(x, y)?.closest("[data-index]") === card) return { x, y };
          }
        }
        return null;
      });
    await expect(async () => {
      const point = await aimAtSecondCard();
      expect(point, "second card is hit-testable").not.toBeNull();
      await page.mouse.click(point!.x, point!.y);
      await expect(section.getByRole("link", { name: "Hoodies" })).toHaveAttribute(
        "aria-current",
        "true",
        { timeout: 1500 },
      );
    }).toPass();
    // The first click only brought the card forward; it did not navigate.
    await expect(page).toHaveURL(/\/en$/);
  });

  test("clicking the front card opens its category", async ({ page, isMobile }) => {
    test.skip(isMobile, "pointer behaviour");
    await page.goto("/en");
    const section = page.locator("#categories");
    await section.scrollIntoViewIfNeeded();
    // The cards live in 3D behind flat layers: this guards against those layers eating clicks.
    await expect(section.locator("[data-ready=true]")).toBeAttached();
    const stage = section.locator(".flow-stage");
    await expect(stage).toBeVisible();
    await expect(async () => {
      const box = await section.locator('li[data-index="0"]').boundingBox();
      expect(box, "front card has a box").not.toBeNull();
      await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height * 0.4);
      await expect(page).toHaveURL(/shop\/jackets/, { timeout: 1500 });
    }).toPass();
  });

  test("reduced motion keeps a still, complete row", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    const section = page.locator("#categories");
    await expect(section.locator("ul.flow-track")).not.toHaveAttribute("data-flow", /.+/);
    await expect(async () => {
      await section.getByRole("button", { name: "Next category" }).click();
      await expect(section.getByRole("link", { name: "Hoodies" })).toHaveAttribute(
        "aria-current",
        "true",
        { timeout: 1000 },
      );
    }).toPass();
    await context.close();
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
    // The Hoodie is on the Best sellers stage; the strip and "Choose size" come alive on hydration.
    const stage = page.locator("#best-sellers");
    await expect(async () => {
      await stage.getByRole("button", { name: "Show Garment-Dyed Hoodie on the stage" }).click();
      await expect(stage.getByRole("heading", { name: "Garment-Dyed Hoodie" })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    await expect(async () => {
      await stage.getByRole("button", { name: "Choose size" }).click();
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
