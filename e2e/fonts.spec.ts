import { expect, test } from "@playwright/test";

/**
 * D-048: visible text must be set in the self-hosted brand faces. The Arial and Tahoma fallbacks have
 * Arabic glyphs, so a wrong stack still "works" and only looks off; ask the browser what it painted.
 * Decorative arrows are aria-hidden and skipped: no brand face has the glyph.
 */
for (const path of ["/en/shop", "/fa/shop", "/fa/lookbook", "/fa/product/n01-drape-trench-coat"]) {
  test(`${path} paints no system fallback font`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");

    const fallbacks = async () => {
      const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", {
        nodeId: root.nodeId,
        selector: ':is(header, main, footer) :not(:has(*), script, style, [aria-hidden="true"])',
      });
      const found = new Set<string>();
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        for (const font of fonts) {
          if (/^(Arial|Tahoma|Times)/.test(font.familyName)) found.add(font.familyName);
        }
      }
      return [...found];
    };
    await expect.poll(fallbacks, { timeout: 15_000 }).toEqual([]);
  });
}
