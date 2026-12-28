import { expect, type Page, test } from "@playwright/test";

const COAT = "/en/product/n01-drape-trench-coat";

/** Scrolls to the notes and waits until the first one has landed and opened. */
async function settle(page: Page, path: string) {
  await page.goto(path);
  await expect(async () => {
    await page.locator(".notes-stage").evaluate((node) => node.scrollIntoView({ block: "center" }));
    await expect(page.locator(".notes")).toHaveAttribute("data-arrival", "here", { timeout: 2500 });
  }).toPass();
}

const openNote = (page: Page) => page.locator('.note[data-open="true"]');

test.describe("folded notes", () => {
  test("one note is open and the buttons turn to the next and the previous", async ({ page }) => {
    await settle(page, COAT);
    await expect(openNote(page)).toHaveCount(1);
    await expect(openNote(page).getByRole("heading")).toHaveText("Moves beautifully");
    await page.getByRole("button", { name: "Next note" }).click();
    await expect(openNote(page).getByRole("heading")).toHaveText("Long, in a good way");
    await page.getByRole("button", { name: "Previous note" }).click();
    await page.getByRole("button", { name: "Previous note" }).click();
    await expect(openNote(page).getByRole("heading")).toHaveText("Creases on the train");
  });

  test("a note is picked from the pile and takes the focus", async ({ page }) => {
    await settle(page, COAT);
    await page.waitForTimeout(1500);
    // A click at the point itself: Playwright's own hit check ignores the depth of 3D layers.
    const cover = page.getByRole("button", { name: /Open the note “Long, in a good way”/ });
    const box = await cover.boundingBox();
    if (!box) throw new Error("no pile");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(openNote(page).getByRole("heading")).toHaveText("Long, in a good way");
    await expect(openNote(page).locator("article")).toBeFocused();
    await expect(page.locator(".notes [aria-live]")).toContainText("Longer than expected");
  });

  test("a note is opened from the keyboard", async ({ page }) => {
    await settle(page, COAT);
    await page.getByRole("button", { name: /Open the note “The lining matters”/ }).focus();
    await page.keyboard.press("Enter");
    await expect(openNote(page).getByRole("heading")).toHaveText("The lining matters");
  });

  test("pulling the open note sideways turns it", async ({ page }) => {
    await settle(page, COAT);
    await page.waitForTimeout(2300);
    const box = await openNote(page).locator(".note-mid").boundingBox();
    if (!box) throw new Error("no open note");
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.7, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7 - 90, y, { steps: 5 });
    await page.mouse.up();
    await expect(openNote(page).getByRole("heading")).toHaveText("Long, in a good way");
  });

  test("Persian: digits, labels and no sideways scroll", async ({ page }) => {
    await settle(page, "/fa/product/n21-cap-toe-oxford");
    await expect(page.locator(".notes-average")).toContainText("۴٫۸");
    await page.getByRole("button", { name: "یادداشت بعدی" }).click();
    await expect(openNote(page).getByRole("heading")).toHaveText("کفشی که می‌شود تعمیرش کرد");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the phone's buy bar stays above the notes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await settle(page, COAT);
    const onTop = await page.locator(".dossier-bar").evaluate((bar) => {
      const box = bar.getBoundingClientRect();
      return bar.contains(document.elementFromPoint(box.left + 24, box.top + box.height / 2));
    });
    expect(onTop).toBe(true);
  });
});

test.describe("without motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("every note lies open and nothing has to be pressed", async ({ page }) => {
    await page.goto(COAT);
    await expect(page.locator(".notes article")).toHaveCount(5);
    for (const body of await page.locator(".note-body").all()) await expect(body).toBeVisible();
    await expect(page.getByRole("button", { name: "Next note" })).toBeHidden();
    await expect(page.locator(".notes [inert]:visible")).toHaveCount(0);
  });
});
