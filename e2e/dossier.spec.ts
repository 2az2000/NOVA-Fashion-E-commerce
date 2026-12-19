import { expect, type Page, test } from "@playwright/test";

/**
 * The product page's "Turntable Dossier" (DESIGN.md, MOTION.md, D-034): a pinned turntable on a
 * large screen, a flowing page with a draggable plate elsewhere, and always the full content.
 */

const PARKA = "/en/product/n01-drape-trench-coat";

const scope = (page: Page) => page.locator(".dossier-scope");
const stage = (page: Page) => page.locator(".dossier-stage");
const activeTitle = (page: Page) => page.locator('.dossier-chapter[data-active="true"] h2');
const angle = (page: Page) =>
  stage(page).evaluate((el) => (el as HTMLElement).style.getPropertyValue("--angle"));

test.describe("Turntable Dossier on a large screen", () => {
  test.skip(({ isMobile }) => isMobile, "the pinned turntable is for large screens");

  test("scrolling through the chapters turns the plate while buying stays at hand", async ({
    page,
  }) => {
    await page.goto(PARKA);
    await expect(scope(page)).toHaveAttribute("data-mode", "turntable");
    await expect(activeTitle(page)).toHaveText("Form");
    const index = page.getByRole("navigation", { name: "Chapters of the dossier" });
    await index.getByRole("button", { name: "Go to chapter 2: Cloth" }).click();
    await expect(activeTitle(page)).toHaveText("Cloth");
    await expect.poll(() => angle(page)).toBe("-120.00");
    await expect(page.getByText(/Plate 2 of 3/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Select a size" })).toBeInViewport();
    await expect(index.getByRole("button", { name: "Go to chapter 2: Cloth" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    await page.mouse.wheel(0, 3000);
    await expect(page.getByRole("heading", { name: "Reviews" })).toBeInViewport();
  });

  test("arrow keys on the plate move through the chapters", async ({ page }) => {
    await page.goto(PARKA);
    await expect(scope(page)).toHaveAttribute("data-mode", "turntable");
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(activeTitle(page)).toHaveText("Cloth");
    await page.keyboard.press("End");
    await expect(activeTitle(page)).toHaveText("Delivery");
    await page.keyboard.press("Home");
    await expect(activeTitle(page)).toHaveText("Form");
  });

  test("reduced motion gets the flowing page with every chapter visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(PARKA);
    await expect(scope(page)).toHaveAttribute("data-mode", "flow");
    for (const title of ["Form", "Cloth", "Fit", "Care", "Delivery"]) {
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    }
  });
});

test.describe("Turntable Dossier on a phone", () => {
  test.skip(({ isMobile }) => !isMobile, "the phone layout");

  test("the arrows turn the plate and the page never scrolls sideways", async ({ page }) => {
    await page.goto(PARKA);
    await expect(scope(page)).toHaveAttribute("data-mode", "flow");
    await expect(async () => {
      await page.getByRole("button", { name: "Turn on" }).click();
      await expect(page.getByText(/Plate 2 of 3/)).toBeVisible({ timeout: 1000 });
    }).toPass();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the bar asks for a size, then adds the piece", async ({ page }) => {
    await page.goto(PARKA);
    const bar = page.locator(".dossier-bar");
    await expect(bar).toBeVisible();
    await expect(async () => {
      await bar.getByRole("button", { name: "Choose size" }).click();
      await expect(page.locator('input[value="M"]')).toBeAttached({ timeout: 1000 });
    }).toPass();
    await page.locator("label", { has: page.locator('input[value="M"]') }).click();
    await expect(page.getByText("Size M selected")).toBeVisible();
    await page.mouse.wheel(0, 1600);
    await bar.getByRole("button", { name: /Add Drape Trench Coat/ }).click();
    await expect(page.getByRole("dialog", { name: /bag/i })).toContainText("Drape Trench Coat");
  });
});

test.describe("Turntable Dossier without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("is a complete product page", async ({ page }) => {
    await page.goto(PARKA);
    await expect(page.getByRole("heading", { level: 1, name: "Drape Trench Coat" })).toBeVisible();
    for (const title of ["Form", "Cloth", "Fit", "Care", "Delivery"]) {
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("img", { name: /front view/ }).first()).toBeVisible();
  });
});
