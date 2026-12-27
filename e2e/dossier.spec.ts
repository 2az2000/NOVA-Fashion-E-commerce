import { expect, type Page, test } from "@playwright/test";

/**
 * The product page's staircase, "The Falling Photograph" (DESIGN.md, MOTION.md, D-052): four moulds,
 * one card that falls from step to step and turns over on the way, and always the full content.
 */

const TRENCH = "/en/product/n01-drape-trench-coat";
const CHAPTERS = ["Form", "Cloth", "Fit", "Care", "Delivery"];

const stairs = (page: Page) => page.locator(".stairs");
const moulds = (page: Page) => page.locator(".stairs-mould");
const card = (page: Page) => page.locator(".fall-card");
/** The view whose photograph faces the visitor. */
const facing = (page: Page) =>
  card(page).evaluate((el) => {
    const turn = Number(/rotateY\((-?[\d.]+)deg\)/.exec((el as HTMLElement).style.transform)?.[1]);
    const side = Math.round(Math.abs(turn) / 180) % 2;
    return Number(
      el.querySelector<HTMLElement>(`[data-side="${side}"] [data-on="true"]`)?.dataset.view,
    );
  });
const ready = (page: Page) => expect(moulds(page).first()).toHaveAttribute("data-here", "true");
const toMould = (page: Page, k: number) =>
  moulds(page)
    .nth(k)
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

test.describe("The Falling Photograph", () => {
  test("falls three steps, shows another view on each, and lies exactly in its mould", async ({
    page,
  }) => {
    await page.goto(TRENCH);
    await expect(moulds(page)).toHaveCount(4);
    await ready(page);
    for (const k of [0, 1, 2, 3]) {
      await toMould(page, k);
      await expect(moulds(page).nth(k)).toHaveAttribute("data-here", "true", { timeout: 10_000 });
      expect(await facing(page)).toBe(k);
      await expect
        .poll(async () => {
          const a = (await moulds(page).nth(k).boundingBox())!;
          const b = (await card(page).boundingBox())!;
          return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
        })
        .toBeLessThan(2);
    }
    // And back up again.
    await toMould(page, 0);
    await expect(moulds(page).first()).toHaveAttribute("data-here", "true", { timeout: 10_000 });
    expect(await facing(page)).toBe(0);
  });

  test("turns in 3D on the way: it is seen between two steps and part way round", async ({
    page,
  }) => {
    await page.goto(TRENCH);
    await ready(page);
    const turns = await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>(".fall-card")!;
      document
        .querySelectorAll(".stairs-mould")[1]!
        .scrollIntoView({ block: "center", behavior: "instant" });
      const seen: number[] = [];
      const start = performance.now();
      while (performance.now() - start < 2500) {
        await new Promise(requestAnimationFrame);
        seen.push(Number(/rotateY\((-?[\d.]+)deg\)/.exec(el.style.transform)?.[1]));
      }
      return seen;
    });
    expect(turns.some((turn) => turn > 20 && turn < 160)).toBe(true);
    expect(turns.at(-1)).toBe(180);
  });

  test("a colour change exchanges every photograph", async ({ page }) => {
    await page.goto("/en/product/n07-garment-dyed-hoodie");
    await ready(page);
    await page.locator("label", { has: page.locator('input[value="blush"]') }).click();
    await expect(page.locator('.stairs-mould img[src*="blush"]').first()).toBeAttached();
    await expect(page.locator('.fall-card img[src*="sage"]')).toHaveCount(0);
  });

  test("Persian mirrors the stairs: each step is further from the right", async ({ page }) => {
    await page.goto("/fa/product/n01-drape-trench-coat");
    const lefts = await moulds(page).evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().left),
    );
    expect(lefts).toHaveLength(4);
    for (let k = 1; k < 4; k += 1) expect(lefts[k]!).toBeLessThan(lefts[k - 1]!);
  });

  test("reduced motion gets every photograph in its own mould", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(TRENCH);
    await expect(stairs(page)).toHaveAttribute("data-falling", "false");
    await expect(card(page)).toHaveCount(0);
    for (const photo of await page.locator(".stairs-photo").all())
      await expect(photo).toHaveCSS("opacity", "1");
    for (const title of CHAPTERS)
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  });
});

test.describe("The staircase on a large screen", () => {
  test.skip(({ isMobile }) => isMobile, "the chapter index is for large screens");

  test("the chapter index goes to a step while buying stays at hand", async ({ page }) => {
    await page.goto(TRENCH);
    await ready(page);
    const index = page.getByRole("navigation", { name: "Chapters of the dossier" });
    for (const [n, title, step] of [
      [3, "Fit", 2],
      [5, "Delivery", 3],
      [1, "Form", 0],
    ] as const) {
      const link = index.getByRole("button", { name: `Go to chapter ${n}: ${title}` });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "step");
      await expect(moulds(page).nth(step)).toHaveAttribute("data-here", "true", {
        timeout: 10_000,
      });
      await expect(page.getByRole("button", { name: "Select a size" })).toBeInViewport();
    }
  });
});

test.describe("The staircase on a phone", () => {
  test.skip(({ isMobile }) => !isMobile, "the phone layout");

  test("the price comes right after the first photograph and nothing scrolls sideways", async ({
    page,
  }) => {
    await page.goto(TRENCH);
    await ready(page);
    const tops = await page.evaluate(() =>
      [".stairs-mould", ".stairs-panel", '[data-step="1"]'].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().top,
      ),
    );
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the bar asks for a size, then adds the piece", async ({ page }) => {
    await page.goto(TRENCH);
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

test.describe("The staircase without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("is a complete product page", async ({ page }) => {
    await page.goto(TRENCH);
    await expect(page.getByRole("heading", { level: 1, name: "Drape Trench Coat" })).toBeVisible();
    for (const title of CHAPTERS)
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("img", { name: /front view/ }).first()).toBeVisible();
    await expect(page.locator(".stairs-photo")).toHaveCount(4);
  });
});
