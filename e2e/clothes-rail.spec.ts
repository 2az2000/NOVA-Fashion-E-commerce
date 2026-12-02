import { expect, type Page, test } from "@playwright/test";

/**
 * The product page's clothes rail (DESIGN.md "The Rail", MOTION.md, D-033): a rack of real
 * cut-out photographs you flip through. Seven pieces hang under the hoodie (none of them hoodies).
 */

const HOODIE = "/en/product/n07-garment-dyed-hoodie";

const section = (page: Page) => page.locator("section[aria-labelledby=rail-title]");
const stage = (page: Page) => section(page).locator(".rack-stage");
const caption = (page: Page) => section(page).locator(".rack-caption");
const pieces = (page: Page) => stage(page).locator("[data-piece]");

/** Opens a product page, brings the rack into view and waits until it is measured and painted. */
async function seeRack(page: Page, path = HOODIE) {
  await page.goto(path);
  await section(page).scrollIntoViewIfNeeded();
  await expect(stage(page)).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
  await stage(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
}

test.describe("The clothes rail", () => {
  test("hangs real cut-outs with an honest note, the best match facing you", async ({ page }) => {
    await seeRack(page);
    await expect(pieces(page)).toHaveCount(7);
    for (const src of await pieces(page)
      .locator("img")
      .evaluateAll((imgs) =>
        imgs.map((img) =>
          decodeURIComponent((img as HTMLImageElement).currentSrc || img.getAttribute("src") || ""),
        ),
      )) {
      expect(src).toContain("/assets/images/rail/");
    }
    await expect(caption(page)).toContainText("04 / 07");
    await expect(
      section(page).getByText("Sample photography, cut out and hung for display."),
    ).toBeVisible();
    // Every piece is still a plain link for assistive tech.
    await expect(
      section(page).getByRole("list", { name: "Pieces on this rail" }).getByRole("link"),
    ).toHaveCount(7);
  });

  test("next and previous flip the rack", async ({ page }) => {
    await seeRack(page);
    const first = await caption(page).getByRole("link").textContent();
    await section(page).getByRole("button", { name: "Next piece" }).click();
    await expect(caption(page)).toContainText("05 / 07");
    await expect(caption(page).getByRole("link")).not.toHaveText(first ?? "");
    await section(page).getByRole("button", { name: "Previous piece" }).click();
    await section(page).getByRole("button", { name: "Previous piece" }).click();
    await expect(caption(page)).toContainText("03 / 07");
  });

  test("arrow keys flip, Enter lifts the piece and Escape puts it back", async ({ page }) => {
    await seeRack(page);
    await stage(page).locator('[data-piece][tabindex="0"]').focus();
    await page.keyboard.press("ArrowRight");
    await expect(caption(page)).toContainText("05 / 07");
    await expect(stage(page).locator('[data-piece="4"]')).toBeFocused();
    const name = (await caption(page).getByRole("link").textContent())?.trim() ?? "";
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await expect(dialog.getByText("Photographed from the front only")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(stage(page).locator('[data-piece="4"]')).toBeFocused();
  });

  test("Look closer opens the details and Open product goes to the piece", async ({ page }) => {
    await seeRack(page);
    const name = (await caption(page).getByRole("link").textContent())?.trim() ?? "";
    await section(page).getByRole("button", { name: "Look closer" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await dialog.getByRole("link", { name: "Open product" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  });

  test("brushing along the rail parts it under the hand", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "a mouse brush; phones swipe");
    await seeRack(page);
    const box = await stage(page).boundingBox();
    expect(box).not.toBeNull();
    const y = box!.y + box!.height * 0.45;
    await page.mouse.move(box!.x + box!.width / 2, y);
    await page.mouse.move(box!.x + box!.width - 4, y, { steps: 20 });
    await expect(caption(page)).toContainText("07 / 07");
    await page.mouse.move(box!.x + 4, y, { steps: 30 });
    await expect(caption(page)).toContainText("01 / 07");
  });

  test("right-to-left hangs the first piece at the inline start", async ({ page }) => {
    await seeRack(page, "/fa/product/n07-garment-dyed-hoodie");
    await expect(
      section(page).getByRole("heading", { name: "از جالباسی بیشتر ببینید" }),
    ).toBeVisible();
    const first = await pieces(page).first().boundingBox();
    const last = await pieces(page).last().boundingBox();
    expect(first!.x).toBeGreaterThan(last!.x);
  });
});
