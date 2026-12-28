import { expect, type Page, test } from "@playwright/test";

const COAT = "/en/product/n01-drape-trench-coat";

/** Scrolls to the notes and waits until they have been dealt. */
async function settle(page: Page, path: string) {
  await page.goto(path);
  await expect(async () => {
    await page.locator(".notes-row").evaluate((node) => node.scrollIntoView({ block: "center" }));
    await expect(page.locator(".notes")).toHaveAttribute("data-arrival", "here", { timeout: 2500 });
  }).toPass();
}

const note = (page: Page, index: number) => page.locator(".note").nth(index);
const openNotes = (page: Page) => page.locator('.note[data-open="true"]');

test.describe("the fan of notes", () => {
  test.beforeEach(({ isMobile }) => test.skip(Boolean(isMobile), "wide screens with a mouse"));

  test("folded notes show the beginning; the mouse unfolds one and leaving folds it", async ({
    page,
  }) => {
    await settle(page, COAT);
    await expect(openNotes(page)).toHaveCount(0);
    await expect(note(page, 1).locator(".note-excerpt")).toBeVisible();

    const box = await note(page, 1).boundingBox();
    if (!box) throw new Error("no note");
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
    await expect(note(page, 1)).toHaveAttribute("data-open", "true");
    await expect(openNotes(page)).toHaveCount(1);
    // Unfolded, the full text lies below the photograph.
    await expect
      .poll(async () => {
        const print = await note(page, 1).locator(".note-print").boundingBox();
        const body = await note(page, 1).locator(".note-body").boundingBox();
        return print && body ? body.y > print.y + print.height - 1 : false;
      })
      .toBe(true);

    await page.mouse.move(box.x, 5);
    await expect(openNotes(page)).toHaveCount(0);
  });

  test("the keyboard opens notes and Escape folds them", async ({ page }) => {
    await settle(page, COAT);
    await note(page, 0).getByRole("button").focus();
    await page.keyboard.press("Tab");
    await expect(note(page, 1)).toHaveAttribute("data-open", "true");
    await expect(note(page, 1).getByRole("button")).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(openNotes(page)).toHaveCount(0);
  });
});

test.describe("the row of notes", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "phones"));

  test("the note in the middle is open and a tap brings another there", async ({ page }) => {
    await settle(page, COAT);
    await expect(note(page, 0)).toHaveAttribute("data-open", "true");
    await note(page, 1)
      .getByRole("button")
      .click({ position: { x: 20, y: 200 } });
    await expect(note(page, 1)).toHaveAttribute("data-open", "true");
    await expect(openNotes(page)).toHaveCount(1);
  });

  test("the buy bar stays above the notes", async ({ page }) => {
    await settle(page, COAT);
    const onTop = await page.locator(".dossier-bar").evaluate((bar) => {
      const box = bar.getBoundingClientRect();
      return bar.contains(document.elementFromPoint(box.left + 24, box.top + box.height / 2));
    });
    expect(onTop).toBe(true);
  });
});

test("Persian: digits, texts and no sideways scroll of the page", async ({ page }) => {
  await settle(page, "/fa/product/n21-cap-toe-oxford");
  await expect(page.locator(".notes-average")).toContainText("۴٫۸");
  await expect(note(page, 1).getByRole("heading")).toHaveText("کفشی که می‌شود تعمیرش کرد");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe("without motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("every note lies open and nothing has to be pressed", async ({ page }) => {
    await page.goto(COAT);
    await expect(page.locator(".notes article")).toHaveCount(5);
    for (const body of await page.locator(".note-body").all()) await expect(body).toBeVisible();
    await expect(page.locator(".note-open:visible, .note-excerpt:visible")).toHaveCount(0);
  });
});
