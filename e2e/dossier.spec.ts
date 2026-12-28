import { expect, type Page, test } from "@playwright/test";

/**
 * The product page's staircase, "The Falling Photograph" (DESIGN.md, MOTION.md, D-052, D-053): four places,
 * one card that falls from step to step and turns over on the way, and always the full content.
 */

const TRENCH = "/en/product/n01-drape-trench-coat";
const CHAPTERS = ["Form", "Cloth", "Fit", "Care", "Delivery"];

const stairs = (page: Page) => page.locator(".stairs");
const places = (page: Page) => page.locator(".stairs-place");
const card = (page: Page) => page.locator(".fall-card");
/** The view whose photograph faces the visitor. */
const facing = (page: Page) =>
  card(page).evaluate((el) => {
    const turns = [...(el as HTMLElement).style.transform.matchAll(/rotate[XY]\((-?[\d.]+)deg\)/g)];
    const turn = turns.reduce((sum, match) => sum + Number(match[1]), 0);
    const side = Math.round(Math.abs(turn) / 180) % 2;
    return Number(
      el.querySelector<HTMLElement>(`[data-side="${side}"] [data-on="true"]`)?.dataset.view,
    );
  });
const ready = (page: Page) => expect(places(page).first()).toHaveAttribute("data-here", "true");
const toPlace = (page: Page, k: number) =>
  places(page)
    .nth(k)
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

test.describe("The Falling Photograph", () => {
  test("falls three steps, shows another view on each, and lies exactly in its place", async ({
    page,
  }) => {
    await page.goto(TRENCH);
    await expect(places(page)).toHaveCount(4);
    await ready(page);
    for (const k of [0, 1, 2, 3]) {
      await toPlace(page, k);
      await expect(places(page).nth(k)).toHaveAttribute("data-here", "true", { timeout: 10_000 });
      expect(await facing(page)).toBe(k);
      await expect
        .poll(async () => {
          const a = (await places(page).nth(k).boundingBox())!;
          const b = (await card(page).boundingBox())!;
          return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
        })
        .toBeLessThan(2);
    }
    // And back up again.
    await toPlace(page, 0);
    await expect(places(page).first()).toHaveAttribute("data-here", "true", { timeout: 10_000 });
    expect(await facing(page)).toBe(0);
  });

  test("moves with the scroll, and settles on a step when the scroll stops half way", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a wheel is needed");
    await page.goto(TRENCH);
    await ready(page);
    const result = await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>(".fall-card")!;
      const second = document.querySelectorAll(".stairs-place")[1]!;
      const frame = () => new Promise(requestAnimationFrame);
      const start = el.style.transform;
      const box = second.getBoundingClientRect();
      // Half way down to the second step, as a hand would scroll there.
      const goal = (box.top + box.height / 2 - window.innerHeight / 2) * 0.62;
      for (let i = 1; i <= 20; i += 1) {
        window.scrollTo({ top: (goal * i) / 20, behavior: "instant" });
        await frame();
      }
      await frame();
      return { start, during: el.style.transform };
    });
    // It is already on its way while the hand is still moving.
    expect(result.during).not.toBe(result.start);
    await expect.poll(() => page.locator('.stairs-place[data-here="true"]').count()).toBe(1);
  });

  test("falls in three different manners", async ({ page }) => {
    await page.goto(TRENCH);
    await ready(page);
    const seen = await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>(".fall-card")!;
      const read = (name: string) =>
        [...el.style.transform.matchAll(new RegExp(`${name}\\((-?[\\d.]+)deg\\)`, "g"))].map((m) =>
          Math.abs(Number(m[1])),
        );
      const falls: { x: number; y: number }[] = [];
      for (const k of [1, 2, 3]) {
        document
          .querySelectorAll(".stairs-place")
          [k]!.scrollIntoView({ block: "center", behavior: "instant" });
        const most = { x: 0, y: 0 };
        const start = performance.now();
        while (performance.now() - start < 1500) {
          await new Promise(requestAnimationFrame);
          most.x = Math.max(most.x, read("rotateX")[0]!);
          most.y = Math.max(most.y, read("rotateY")[0]!);
        }
        falls.push(most);
      }
      return falls;
    });
    // Over like a page, head over heels, and round one and a half times.
    expect(seen[0]!.x).toBeLessThan(20);
    expect(seen[0]!.y).toBeGreaterThan(90);
    expect(seen[1]!.x).toBeGreaterThan(90);
    expect(seen[1]!.y).toBe(0);
    expect(seen[2]!.y).toBeGreaterThan(270);
  });

  test("nothing is written under the photographs and no empty frame is shown", async ({ page }) => {
    await page.goto(TRENCH);
    await ready(page);
    await expect(page.getByText(/enlarged ×|View \d of/)).toHaveCount(0);
    for (const photo of await page.locator(".stairs-photo").all())
      await expect(photo).toHaveCSS("opacity", "0");
    await expect(places(page).nth(1)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("a colour change exchanges every photograph", async ({ page }) => {
    await page.goto("/en/product/n07-garment-dyed-hoodie");
    await ready(page);
    await page.locator("label", { has: page.locator('input[value="blush"]') }).click();
    await expect(page.locator('.stairs-place img[src*="blush"]').first()).toBeAttached();
    await expect(page.locator('.fall-card img[src*="sage"]')).toHaveCount(0);
  });

  test("Persian mirrors the stairs: each step is further from the right", async ({ page }) => {
    await page.goto("/fa/product/n01-drape-trench-coat");
    const lefts = await places(page).evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().left),
    );
    expect(lefts).toHaveLength(4);
    for (let k = 1; k < 4; k += 1) expect(lefts[k]!).toBeLessThan(lefts[k - 1]!);
  });

  test("reduced motion gets every photograph in its own place", async ({ page }) => {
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
      await expect(places(page).nth(step)).toHaveAttribute("data-here", "true", {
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
      [".stairs-place", ".stairs-panel", '[data-step="1"]'].map(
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
    // It stays away while the sizes can be tapped, so it never covers them.
    await page.locator("label", { has: page.locator('input[value="M"]') }).scrollIntoViewIfNeeded();
    await expect(bar).toHaveCount(0);
    await toPlace(page, 1);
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
