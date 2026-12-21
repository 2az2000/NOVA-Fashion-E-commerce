import { expect, type Page, test } from "@playwright/test";

/** The homepage "The Edit" section (DESIGN.md, MOTION.md): content, arrival and tilt. */

const PIECES = [
  ["The piece", "Ivory Pleated Trouser", "n15-ivory-pleated-trouser"],
  ["Styled with", "Cream Car Coat", "n05-cream-car-coat"],
  ["Styled with", "Lug Penny Loafer", "n22-penny-loafer"],
  ["Complete the look", "Quilted Clutch", "n30-quilted-clutch"],
] as const;

/** Scrolls the section into view and waits for the arrival to end. */
async function seeEdit(page: Page) {
  const section = page.locator("#new-arrivals");
  await section.scrollIntoViewIfNeeded();
  await section
    .locator("[data-edit-plate]")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(section.locator("[data-ready=true]")).toBeAttached({ timeout: 10_000 });
  return section;
}

test.describe("The Edit", () => {
  test("shows four role-labelled pieces, linked, in reading order", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("#new-arrivals");
    await expect(
      page.getByRole("heading", { level: 2, name: "The Edit", exact: true }),
    ).toBeAttached();
    await expect(section.getByText("Just in", { exact: true })).toBeAttached();
    // Direct children only: a card's size strip is a list too.
    const items = section.getByRole("list", { name: "The pieces in this edit" }).locator("> li");
    await expect(items).toHaveCount(4);
    for (const [index, [role, name, slug]] of PIECES.entries()) {
      const item = items.nth(index);
      await expect(item.locator("p").first()).toHaveText(role);
      await expect(item.getByRole("link", { name })).toHaveAttribute(
        "href",
        new RegExp(`/en/product/${slug}`),
      );
    }
    await expect(section.getByRole("link", { name: /Shop all new arrivals/ })).toHaveAttribute(
      "href",
      /\/en\/shop\?sort=newest$/,
    );
    // The designer's cuts: no worn claim for the partners, no look-03, no label-bearing coat.
    await expect(section).not.toContainText("Soft Wool Coat");
    await expect(section).toContainText("On the figure: Ivory Pleated Trouser.");
  });

  test("the lead photograph is look-04 and has alt text", async ({ page }) => {
    await page.goto("/en");
    const photo = page.locator("#new-arrivals figure img");
    await expect(photo).toHaveAttribute("alt", /black shirt, ivory pleated trousers/);
    await expect(photo).toHaveAttribute("src", /look-04/);
    // Not a link, and not focusable.
    await expect(page.locator("#new-arrivals figure a")).toHaveCount(0);
  });

  test("the date line is computed from the pieces (EN) and Persian in FA", async ({ page }) => {
    await page.goto("/en");
    const line = page.locator("#new-arrivals header p").last();
    const text = (await line.innerText()).replace(/\s/g, " ");
    expect(text.toLowerCase()).toBe("added october 15 – 22, 2026");
    await page.goto("/fa");
    const fa = page.locator("#new-arrivals header p").last();
    await expect(fa).toContainText("اضافه‌شده در");
    await expect(fa).toHaveText(/[۰-۹]/);
    await expect(page.locator("#new-arrivals h2")).toHaveText("گزیده‌ی استایل");
  });

  test("RTL mirrors the rails: the lead piece sits on the right", async ({ page, isMobile }) => {
    test.skip(isMobile, "the rails are a desktop layout");
    await page.goto("/fa");
    const section = page.locator("#new-arrivals");
    const first = await section.locator("li").first().boundingBox();
    const photo = await section.locator("figure").boundingBox();
    expect(first!.x).toBeGreaterThan(photo!.x + photo!.width);
  });

  test("the arrival ends with data-ready and leaves nothing hidden or transformed", async ({
    page,
  }) => {
    await page.goto("/en");
    const section = await seeEdit(page);
    const root = section.locator("[data-ready=true]");
    await expect(root).not.toHaveAttribute("data-flow", /.+/);
    for (const el of await section.locator(".edit-plate, .edit-rise").all()) {
      await expect(el).toHaveCSS("opacity", "1");
      await expect(el).toHaveCSS("transform", "none");
    }
  });

  test("the arrival starts folded and ends open", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("#new-arrivals");
    // Wait for hydration to fold it while it is still below the viewport.
    const root = section.locator(":scope > div").nth(1);
    await expect(root).toHaveAttribute("data-flow", "fold");
    await expect(section.locator("li").first()).toHaveCSS("opacity", "0");
    await section
      .locator("[data-edit-plate]")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(root).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
    await expect(section.locator("li").last()).toHaveCSS("opacity", "1");
  });

  test("reduced motion shows everything at once, with no hidden or transformed state", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/en");
    const section = page.locator("#new-arrivals");
    await expect(section.locator("[data-ready=true]")).toBeAttached();
    await expect(section.locator("[data-flow]")).toHaveCount(0);
    for (const el of await section.locator(".edit-plate, .edit-rise").all()) {
      await expect(el).toHaveCSS("opacity", "1");
      await expect(el).toHaveCSS("transform", "none");
    }
    await context.close();
  });

  test("without JavaScript every piece is visible and linked", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/en");
    const section = page.locator("#new-arrivals");
    for (const [, name] of PIECES) await expect(section.getByRole("link", { name })).toBeAttached();
    for (const el of await section.locator(".edit-plate, .edit-rise").all()) {
      await expect(el).toHaveCSS("opacity", "1");
    }
    await context.close();
  });

  test("the photograph tilts toward a mouse and returns to rest", async ({ page, isMobile }) => {
    test.skip(isMobile, "no tilt on touch");
    await page.goto("/en");
    const section = await seeEdit(page);
    const tilt = section.locator("[data-edit-tilt]");
    const plate = section.locator("[data-edit-plate]");
    const rest = await tilt.evaluate((el) => getComputedStyle(el).transform);
    await expect(async () => {
      const box = await plate.boundingBox();
      await page.mouse.move(box!.x + box!.width * 0.05, box!.y + box!.height * 0.05);
      await page.mouse.move(box!.x + box!.width * 0.9, box!.y + box!.height * 0.1);
      await expect
        .poll(async () => Number(await tilt.evaluate((el) => el.style.getPropertyValue("--tx"))), {
          timeout: 1500,
        })
        .toBeGreaterThan(0.5);
    }).toPass();
    expect(await tilt.evaluate((el) => getComputedStyle(el).transform)).not.toBe(rest);
    await page.mouse.move(2, 2);
    await expect
      .poll(async () => Number(await tilt.evaluate((el) => el.style.getPropertyValue("--tx"))), {
        timeout: 4000,
      })
      .toBe(0);
    await expect(tilt).toHaveCSS("transform", rest);
  });

  test("real clicks still reach the cards", async ({ page, isMobile }) => {
    test.skip(isMobile, "pointer behaviour");
    await page.goto("/en");
    const section = await seeEdit(page);
    await expect(async () => {
      const link = section.getByRole("link", { name: "Cream Car Coat" });
      await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const box = await link.boundingBox();
      await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await expect(page).toHaveURL(/product\/n05-cream-car-coat/, { timeout: 2000 });
    }).toPass();
  });

  test("the wishlist heart on an edit card works with a real click", async ({ page, isMobile }) => {
    test.skip(isMobile, "pointer behaviour");
    await page.goto("/en");
    const section = await seeEdit(page);
    await expect(async () => {
      const heart = section.getByRole("button", { name: /wishlist/i }).first();
      await heart.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const box = await heart.boundingBox();
      await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await expect(page).toHaveURL(/\/en$/);
      await expect(heart).toHaveAttribute("aria-pressed", "true", { timeout: 1500 });
    }).toPass();
  });
});
