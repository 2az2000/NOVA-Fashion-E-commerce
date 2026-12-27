import { expect, type Page, test } from "@playwright/test";

/**
 * The product page's clothes rail (DESIGN.md "The Rail", MOTION.md, D-033), ported from the
 * reference rail gallery: hangers of real cut-out photographs that slide, swing and turn, autoplay,
 * brushing, dragging, a swipe carousel with dots, and a detail view. Seven pieces hang under the
 * hoodie (none of them hoodies).
 */

const HOODIE = "/en/product/n07-garment-dyed-hoodie";

const section = (page: Page) => page.locator("section[aria-labelledby=rail-title]");
const stage = (page: Page) => section(page).locator("[data-stage]");
const garment = (page: Page, i: number) => stage(page).locator(`[data-garment="${i}"]`);

/** Opens a product page, brings the rail into view and waits until it is measured. */
async function seeRail(page: Page, path = HOODIE) {
  await page.goto(path);
  await section(page).scrollIntoViewIfNeeded();
  await expect(stage(page)).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
  await stage(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
}

/** The middle of a hanger on screen (the stage reads the pointer against the hanger's x). */
async function middle(page: Page, i: number) {
  await page.waitForTimeout(900); // let the springs come to rest before aiming
  const box = await garment(page, i).boundingBox();
  expect(box).not.toBeNull();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
}

/** Ends autoplay (any interaction does) and rests the rail with the first piece forward. */
async function takeOver(page: Page) {
  await garment(page, 0).focus();
  await garment(page, 0).evaluate((el) => (el as HTMLElement).blur());
}

/** Brings the mouse straight down onto a hanger, so no other hanger is crossed on the way. */
async function reach(page: Page, i: number) {
  const target = await middle(page, i);
  const top = (await stage(page).boundingBox())!.y;
  await page.mouse.move(target.x, top - 12);
  await page.mouse.move(target.x, target.y, { steps: 10 });
}

const nameOf = async (page: Page, i: number) =>
  ((await garment(page, i).getAttribute("aria-label")) ?? "").split(",")[0]!;

test.describe("The clothes rail", () => {
  test("hangs seven real cut-outs on hangers with price tags and an honest note", async ({
    page,
  }) => {
    await seeRail(page);
    await expect(stage(page).locator("[data-garment]")).toHaveCount(7);
    const sources = await stage(page)
      .locator("[data-garment] img")
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src") ?? ""));
    expect(sources).toHaveLength(7);
    for (const src of sources) expect(src).toContain("/assets/images/rail/");
    await expect(garment(page, 0)).toContainText("$");
    await expect(
      section(page).getByText("Sample photography, cut out and hung for display."),
    ).toBeVisible();
    // Every piece is still a plain link for assistive tech.
    await expect(
      section(page).getByRole("list", { name: "Pieces on this rail" }).getByRole("link"),
    ).toHaveCount(7);
  });

  test("turns the pieces to the front one by one until the visitor takes over", async ({
    page,
  }) => {
    await seeRail(page);
    await expect(stage(page)).toHaveAttribute("data-active", "0", { timeout: 6_000 });
    await expect(stage(page)).toHaveAttribute("data-active", "1", { timeout: 6_000 });
    await garment(page, 4).focus();
    await expect(stage(page)).toHaveAttribute("data-active", "4");
    await page.waitForTimeout(3_200);
    await expect(stage(page)).toHaveAttribute("data-active", "4");
  });

  test("does not play by itself under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seeRail(page);
    await page.waitForTimeout(3_600);
    await expect(stage(page)).toHaveAttribute("data-active", "");
  });

  test("arrow keys flip along the rail, Enter lifts a piece, Escape hangs it back", async ({
    page,
  }) => {
    await seeRail(page);
    await garment(page, 2).focus();
    await page.keyboard.press("ArrowRight");
    await expect(garment(page, 3)).toBeFocused();
    await expect(stage(page)).toHaveAttribute("data-active", "3");
    const name = await nameOf(page, 3);
    await expect(section(page).getByText(name, { exact: true }).last()).toBeVisible();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await expect(dialog.getByText(/Photographed from the front only/)).toBeVisible();
    // No real back photograph, so no Back button pretending there is one.
    await expect(dialog.getByRole("button", { name: "Back", exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(garment(page, 3)).toBeFocused();
  });

  test("brushing turns the piece under the hand and leaving lets the rail rest", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "a mouse brush; phones swipe");
    await seeRail(page);
    await takeOver(page);
    await reach(page, 3);
    await expect(stage(page)).toHaveAttribute("data-active", "3");
    await page.mouse.move(5, 5, { steps: 8 });
    await expect(stage(page)).toHaveAttribute("data-active", "");
  });

  test("the label slides under the piece in front, can be reached and opens the size choice", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "the label is fixed on a phone");
    await seeRail(page);
    await takeOver(page);
    const panel = section(page).locator(".rail-panel");
    const label = section(page).locator("[data-rail-label]");
    for (const i of [1, 6]) {
      await reach(page, i);
      await expect(stage(page)).toHaveAttribute("data-active", String(i));
      const name = await nameOf(page, i);
      await expect(label.getByText(name, { exact: true })).toBeVisible();
      await expect(panel).toHaveAttribute("data-tinted", "true");
      await page.waitForTimeout(900); // the slide
      const [piece, card, box] = await Promise.all([
        garment(page, i).boundingBox(),
        label.boundingBox(),
        panel.boundingBox(),
      ]);
      const centre = piece!.x + piece!.width / 2;
      expect(centre).toBeGreaterThan(card!.x);
      expect(centre).toBeLessThan(card!.x + card!.width);
      expect(card!.x).toBeGreaterThanOrEqual(box!.x);
      expect(card!.x + card!.width).toBeLessThanOrEqual(box!.x + box!.width);
      // Straight down from the piece to its label: the piece stays in front.
      await page.mouse.move(centre, card!.y + card!.height / 2, { steps: 12 });
      await expect(stage(page)).toHaveAttribute("data-active", String(i));
    }
    const name = await nameOf(page, 6);
    await label.getByRole("button", { name: "Choose size" }).click();
    await expect(page.getByRole("dialog")).toContainText(name);
  });

  test("a hanger can be dragged along the bar", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "phones swipe the whole rail instead");
    await seeRail(page);
    await garment(page, 0).focus();
    const from = await middle(page, 0);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x - 160, from.y, { steps: 12 });
    const dragged = await garment(page, 0).boundingBox();
    expect(dragged!.x + dragged!.width / 2).toBeLessThan(from.x - 80);
    await page.mouse.up();
    // A drag never opens the piece.
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("a click lifts the piece; Open product goes to it", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "covered by the tap test");
    await seeRail(page);
    await takeOver(page);
    await reach(page, 2);
    await expect(stage(page)).toHaveAttribute("data-active", "2");
    const name = await nameOf(page, 2);
    const turned = await middle(page, 2);
    await page.mouse.click(turned.x, turned.y);
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await dialog.getByRole("link", { name: "Open product" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  });

  test("Quick view from the detail opens the product preview", async ({ page }) => {
    await seeRail(page);
    await garment(page, 1).focus();
    const name = await nameOf(page, 1);
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").getByRole("button", { name: "Quick view" }).click();
    // The rail's detail gives way to the preview: one dialog, with the piece and a way to buy it.
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(page.getByRole("dialog")).toContainText(name);
    await expect(page.getByRole("dialog").getByRole("radio").first()).toBeAttached();
  });

  test("on a phone the rail is a carousel with dots; a second tap lifts the piece", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "the phone layout");
    await seeRail(page);
    await expect(section(page).locator("[data-mode=carousel]")).toHaveCount(1);
    await section(page)
      .getByRole("button", { name: `Show ${await nameOf(page, 2)}` })
      .click();
    await expect(stage(page)).toHaveAttribute("data-active", "2");
    const target = await middle(page, 2);
    await page.touchscreen.tap(target.x, target.y);
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("right-to-left hangs the first piece at the inline start", async ({ page }) => {
    await seeRail(page, "/fa/product/n07-garment-dyed-hoodie");
    await expect(
      section(page).getByRole("heading", { name: "از جالباسی بیشتر ببینید" }),
    ).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const first = await middle(page, 0);
    const second = await middle(page, 1);
    expect(first.x).toBeGreaterThan(second.x);
  });
});
