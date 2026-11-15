import { expect, type Locator, type Page, test } from "@playwright/test";

/** The homepage "Turntable Stage" (DESIGN.md, MOTION.md): content, honesty, switching, turning. */

// Sample popularity order (mock scores, not real sales).
const ORDER = [
  "Drape Trench Coat",
  "Garment-Dyed Hoodie",
  "Top-Handle Bag",
  "White Crew Tee",
  "Indigo Straight Jean",
  "Denim Chore Jacket",
  "Cap-Toe Oxford",
];

const section = (page: Page) => page.locator("#best-sellers");
const root = (page: Page) => section(page).locator(":scope > div");
const card = (page: Page) => section(page).locator(".stage-card");
const counter = (page: Page) => section(page).getByText(/^Photograph \d of \d · Drag to turn$/);
const showOnStage = (page: Page, name: string) =>
  section(page).getByRole("button", { name: `Show ${name} on the stage` });

/** Scrolls the stage into view and waits until it has hydrated and the entrance has ended. */
async function seeStage(page: Page) {
  await section(page).scrollIntoViewIfNeeded();
  await section(page)
    .locator(".stage-room")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(root(page)).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
  // The strip becomes buttons once hydrated.
  await expect(showOnStage(page, ORDER[1]!)).toBeVisible({ timeout: 10_000 });
}

/** A real mouse click on the middle of an element: it must not be swallowed by anything in 3D. */
async function realClick(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  expect(box, "target has a box").not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
}

test.describe("The Turntable Stage", () => {
  test("shows the top sample best seller, and the strip follows the sample order", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(
      page.getByRole("heading", { level: 2, name: "Best sellers", exact: true }),
    ).toBeAttached();
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText(ORDER[0]!);
    const strip = section(page).getByRole("list", { name: "Best sellers, in sample order" });
    const items = strip.getByRole("listitem");
    // Seven products and the "See all" tile.
    await expect(items).toHaveCount(ORDER.length + 1);
    for (const [index, name] of ORDER.entries()) {
      await expect(items.nth(index)).toContainText(name);
    }
    await expect(items.last().getByRole("link", { name: /See all best sellers/ })).toHaveAttribute(
      "href",
      /\/en\/shop\?sort=popularity$/,
    );
    await expect(
      section(page)
        .getByRole("link", { name: /^See all best sellers/ })
        .first(),
    ).toHaveAttribute("href", /\/en\/shop\?sort=popularity$/);
  });

  test("says plainly that the ranking is invented, and shows no rank, number or sales claim", async ({
    page,
  }) => {
    await page.goto("/en");
    const text = await section(page).innerText();
    await expect(section(page).getByText("Sample ranking", { exact: true })).toBeVisible();
    await expect(
      section(page).getByText("An invented order for this prototype, not real sales."),
    ).toBeVisible();
    expect(text).not.toMatch(/#\s?\d/);
    expect(text).not.toMatch(/\bno\.?\s?\d/i);
    expect(text).not.toMatch(/\b(top|number)\s?\d/i);
    // "Sold out" is a stock state; nothing may say anything was sold.
    expect(text.replace(/sold out/gi, "")).not.toMatch(/\bsold\b/i);
    expect(text).not.toMatch(/selling fast|trending|only \d+ left|hurry/i);
    await expect(section(page).getByText("Sample photograph", { exact: true })).toBeVisible();
  });

  test("is a full-bleed dark band in the ink token", async ({ page }) => {
    await page.goto("/en");
    const styles = await section(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        background: cs.backgroundColor,
        color: cs.color,
        width: el.getBoundingClientRect().width,
        viewport: document.documentElement.clientWidth,
      };
    });
    expect(styles.background).toBe("rgb(30, 26, 21)");
    expect(styles.color).toBe("rgb(246, 242, 234)");
    expect(styles.width).toBe(styles.viewport);
  });

  test("the entrance ends with data-ready and leaves nothing hidden or transformed", async ({
    page,
  }) => {
    await page.goto("/en");
    await seeStage(page);
    await expect(root(page)).not.toHaveAttribute("data-flow", /.+/);
    for (const el of await section(page).locator(".stage-card, .stage-tile, .stage-rise").all()) {
      await expect(el).toHaveCSS("opacity", "1");
      await expect(el).toHaveCSS("transform", "none");
    }
  });

  test("starts folded and ends open when it is scrolled to", async ({ page }) => {
    await page.goto("/en");
    await expect(root(page)).toHaveAttribute("data-flow", "fold");
    await expect(card(page)).toHaveCSS("opacity", "0");
    await section(page)
      .locator(".stage-room")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(root(page)).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
    await expect(card(page)).toHaveCSS("opacity", "1");
  });

  test("clicking a strip item puts that product on the stage, with the right direction", async ({
    page,
  }) => {
    await page.goto("/en");
    await seeStage(page);
    const heading = card(page).getByRole("heading", { level: 3 });
    const live = section(page).locator("[aria-live=polite]");

    await expect(
      section(page).getByRole("button", { name: "Drape Trench Coat, on stage" }),
    ).toHaveAttribute("aria-pressed", "true");

    await showOnStage(page, "Top-Handle Bag").click();
    await expect(heading).toHaveText("Top-Handle Bag", { timeout: 5000 });
    await expect(
      section(page).getByRole("button", { name: "Top-Handle Bag, on stage" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(showOnStage(page, "Drape Trench Coat")).toHaveAttribute("aria-pressed", "false");
    await expect(live).toHaveText(/Top-Handle Bag, colour Cognac\. Photograph 1 of 3\./, {
      timeout: 5000,
    });
    // Forward in the list: the old print leaves one way, the new one arrives from the other.
    expect(await root(page).evaluate((el) => el.style.getPropertyValue("--dir"))).toBe("1");

    await showOnStage(page, "Garment-Dyed Hoodie").click();
    await expect(heading).toHaveText("Garment-Dyed Hoodie", { timeout: 5000 });
    expect(await root(page).evaluate((el) => el.style.getPropertyValue("--dir"))).toBe("-1");
    // The ghost word follows the category, and the product link carries the staged colour.
    await expect(section(page).locator(".stage-word")).toHaveText("Hoodies");
    await expect(card(page).getByRole("link", { name: /Open product/ })).toHaveAttribute(
      "href",
      /\/en\/product\/n07-garment-dyed-hoodie/,
    );
  });

  test("the latest click wins when products are chosen in quick succession", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);
    await showOnStage(page, "Garment-Dyed Hoodie").click();
    await showOnStage(page, "White Crew Tee").click();
    await showOnStage(page, "Cap-Toe Oxford").click();
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText("Cap-Toe Oxford", {
      timeout: 5000,
    });
    await expect(root(page)).not.toHaveAttribute("data-phase", /.+/, { timeout: 5000 });
  });

  test("keyboard: Tab reaches the strip, arrows move focus, Enter puts the item on stage", async ({
    page,
  }) => {
    await page.goto("/en");
    await seeStage(page);
    const first = section(page).getByRole("button", { name: "Drape Trench Coat, on stage" });
    await first.focus();
    await page.keyboard.press("ArrowRight");
    await expect(showOnStage(page, "Garment-Dyed Hoodie")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(showOnStage(page, "Top-Handle Bag")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(showOnStage(page, "Garment-Dyed Hoodie")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText("Garment-Dyed Hoodie", {
      timeout: 5000,
    });
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText("Top-Handle Bag", {
      timeout: 5000,
    });
    // Tab goes on through the strip, in order.
    await page.keyboard.press("Tab");
    await expect(section(page).getByRole("button", { name: /^Show White Crew Tee/ })).toBeFocused();
  });

  test("colour swatches exist only for the Hoodie and the Bag", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);
    const swatches = card(page).getByRole("list", { name: /colours$/ });
    for (const name of ORDER) {
      if (name !== ORDER[0]) await showOnStage(page, name).click();
      await expect(card(page).getByRole("heading", { level: 3 })).toHaveText(name, {
        timeout: 5000,
      });
      // Let the swap and the arrival settle before reading the card.
      await expect(root(page)).not.toHaveAttribute("data-phase", /.+/, { timeout: 5000 });
      await expect(swatches).toHaveCount(
        name === "Garment-Dyed Hoodie" || name === "Top-Handle Bag" ? 1 : 0,
      );
    }
  });

  test("a swatch turns the object to that colour's photograph and updates the card", async ({
    page,
  }) => {
    await page.goto("/en");
    await seeStage(page);
    await showOnStage(page, "Top-Handle Bag").click();
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText("Top-Handle Bag", {
      timeout: 5000,
    });
    await expect(card(page).getByText("Colour: Cognac")).toBeVisible();
    await card(page).getByRole("button", { name: "Colour: Black" }).click();
    await expect(card(page).getByText("Colour: Black")).toBeVisible({ timeout: 5000 });
    await expect(counter(page)).toHaveText(/Photograph 2 of 3/);
    await expect(card(page).getByRole("button", { name: "Colour: Black" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("turn buttons exist only with more than one photograph, wrap round and count", async ({
    page,
  }) => {
    await page.goto("/en");
    await seeStage(page);
    // The Trench Coat has two photographs.
    await expect(counter(page)).toHaveText(/Photograph 1 of 2/);
    const next = section(page).getByRole("button", { name: "Next photograph" });
    const prev = section(page).getByRole("button", { name: "Previous photograph" });
    await next.click();
    await expect(counter(page)).toHaveText(/Photograph 2 of 2/, { timeout: 5000 });
    await next.click();
    await expect(counter(page)).toHaveText(/Photograph 1 of 2/, { timeout: 5000 });
    await prev.click();
    await expect(counter(page)).toHaveText(/Photograph 2 of 2/, { timeout: 5000 });

    // Every product: buttons and hint exactly when the object has more than one face.
    for (const name of ORDER.slice(1)) {
      await showOnStage(page, name).click();
      await expect(card(page).getByRole("heading", { level: 3 })).toHaveText(name, {
        timeout: 5000,
      });
      await expect(root(page)).not.toHaveAttribute("data-phase", /.+/, { timeout: 5000 });
      const faces = await section(page).locator("[data-stage-hit]").getAttribute("data-faces");
      const turnable = Number(faces) > 1;
      await expect(next).toHaveCount(turnable ? 1 : 0);
      await expect(prev).toHaveCount(turnable ? 1 : 0);
      await expect(counter(page)).toHaveCount(turnable ? 1 : 0);
    }
  });

  test("dragging the print turns it to the next photograph", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);
    const hit = section(page).locator("[data-stage-hit]");
    const box = await hit.boundingBox();
    expect(box).not.toBeNull();
    const y = box!.y + box!.height * 0.5;
    await page.mouse.move(box!.x + box!.width * 0.85, y);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.1, y, { steps: 8 });
    await page.mouse.up();
    await expect(counter(page)).toHaveText(/Photograph 2 of 2/, { timeout: 5000 });
    // A drag never navigates or opens anything.
    await expect(page).toHaveURL(/\/en$/);
  });

  test("real clicks reach quick add, Open product and the wishlist", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);

    // A sized product: "Choose size" opens quick view for the staged product.
    const dialog = page.getByRole("dialog", { name: "Drape Trench Coat" });
    await expect(async () => {
      await realClick(page, card(page).getByRole("button", { name: "Choose size" }));
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    const heart = card(page).getByRole("button", { name: "Save Drape Trench Coat to wishlist" });
    await realClick(page, heart);
    await expect(
      card(page).getByRole("button", { name: "Remove Drape Trench Coat from wishlist" }),
    ).toHaveAttribute("aria-pressed", "true");

    // A one-size product is added directly.
    await showOnStage(page, "Top-Handle Bag").click();
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText("Top-Handle Bag", {
      timeout: 5000,
    });
    await expect(root(page)).not.toHaveAttribute("data-phase", /.+/, { timeout: 5000 });
    await realClick(page, card(page).getByRole("button", { name: "Add to bag" }));
    await expect(card(page).getByRole("button", { name: "Added" })).toBeVisible();

    await realClick(page, card(page).getByRole("link", { name: /Open product/ }));
    await expect(page).toHaveURL(/\/en\/product\/n26-top-handle-bag/);
  });

  test("reduced motion shows the static final state and switches instantly", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    await expect(root(page)).toHaveAttribute("data-ready", "true");
    await expect(section(page).locator("[data-flow]")).toHaveCount(0);
    for (const el of await section(page).locator(".stage-card, .stage-tile, .stage-rise").all()) {
      await expect(el).toHaveCSS("opacity", "1");
      await expect(el).toHaveCSS("transform", "none");
    }
    await expect(showOnStage(page, ORDER[2]!)).toBeVisible();
    await showOnStage(page, ORDER[2]!).click();
    // No phases, no waiting: the card is the new product at once.
    await expect(card(page).getByRole("heading", { level: 3 })).toHaveText(ORDER[2]!, {
      timeout: 500,
    });
    await expect(root(page)).not.toHaveAttribute("data-phase", /.+/);
    await context.close();
  });

  test("without JavaScript the server markup is the final state", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/en");
    const sec = section(page);
    await expect(sec.locator("[data-flow]")).toHaveCount(0);
    // The flat first photograph on its matte, in a card with name, price and the link.
    await expect(sec.locator(".stage-face img").first()).toHaveAttribute(
      "src",
      /n01-drape-trench-coat/,
    );
    await expect(sec.locator(".stage-card")).toHaveCSS("opacity", "1");
    await expect(sec.locator(".stage-card").getByRole("heading", { level: 3 })).toHaveText(
      "Drape Trench Coat",
    );
    await expect(sec.locator(".stage-card")).toContainText("$480");
    await expect(sec.getByRole("link", { name: /Open product/ })).toHaveAttribute(
      "href",
      /\/en\/product\/n01-drape-trench-coat/,
    );
    // The strip is plain links; the JS-only controls are absent.
    const strip = sec.getByRole("list", { name: "Best sellers, in sample order" });
    await expect(strip.getByRole("link")).toHaveCount(ORDER.length + 1);
    await expect(strip.getByRole("link").nth(1)).toHaveAttribute(
      "href",
      /\/en\/product\/n07-garment-dyed-hoodie/,
    );
    await expect(sec.locator("[aria-pressed]")).toHaveCount(0);
    await expect(sec.getByRole("button")).toHaveCount(0);
    await context.close();
  });

  test("Persian mirrors everything: the next photograph arrives from the inline end", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/fa");
    await expect(
      page.getByRole("heading", { level: 2, name: "پرفروش‌ها", exact: true }),
    ).toBeAttached();
    await section(page)
      .locator(".stage-room")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(root(page)).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
    expect(await root(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--sign"))).toBe(
      "-1",
    );
    await expect(section(page).getByText("رتبه‌بندی نمونه", { exact: true })).toBeVisible();
    await expect(section(page).getByText("عکس نمونه", { exact: true })).toBeVisible();

    if (!isMobile) {
      // The header sits at the start (right), the label card at the end (left).
      const header = await section(page).locator("header").boundingBox();
      const room = await section(page).locator(".stage-room").boundingBox();
      const label = await card(page).boundingBox();
      expect(header!.x).toBeGreaterThan(room!.x + room!.width / 2);
      expect(label!.x).toBeLessThan(room!.x + room!.width / 2);
    }

    // In LTR the object turns by a negative angle for "next"; in RTL by a positive one.
    const next = section(page).getByRole("button", { name: "عکس بعدی" });
    await expect(async () => {
      await next.click();
      await expect
        .poll(() =>
          section(page)
            .locator(".stage-room")
            .evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--angle"))),
        )
        .toBeGreaterThan(20);
    }).toPass();
    await expect(section(page).getByText(/^عکس ۲ از ۲/)).toBeVisible({ timeout: 5000 });
  });

  test("LTR turns by a negative angle for the next photograph", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);
    await section(page).getByRole("button", { name: "Next photograph" }).click();
    await expect
      .poll(() =>
        section(page)
          .locator(".stage-room")
          .evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--angle"))),
      )
      .toBeLessThan(-20);
  });

  test("the stage never overflows the page sideways", async ({ page }) => {
    await page.goto("/en");
    await seeStage(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
