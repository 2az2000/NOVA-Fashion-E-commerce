// Renders NØVA concept imagery from the dev-only /studio route (docs/3D_PIPELINE.md §8).
//
//   npm run dev                                   # in another terminal
//   node scripts/render-concepts.mjs              # all shots
//   node scripts/render-concepts.mjs look-01 ...  # selected shots
//
// Uses the installed Chrome via Playwright (GPU through ANGLE). Env: STUDIO_URL (default :3000).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.STUDIO_URL ?? "http://localhost:3000";
const only = new Set(process.argv.slice(2));

const response = await fetch(`${base}/studio/manifest`);
if (!response.ok)
  throw new Error(`Studio manifest unavailable (${response.status}). Is "npm run dev" running?`);
const shots = (await response.json()).filter((shot) => only.size === 0 || only.has(shot.id));

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL ?? "chrome",
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
});

const rendered = [];
try {
  for (const shot of shots) {
    const started = Date.now();
    const page = await browser.newPage({
      viewport: { width: shot.width, height: shot.height },
      deviceScaleFactor: 1,
    });
    page.on("pageerror", (error) => console.error(`  [${shot.id}] page error:`, error.message));
    await page.goto(`${base}/studio/${shot.id}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.__NOVA_STUDIO_READY === true, null, {
      timeout: 180_000,
    });
    const output = path.join(root, "public", shot.output);
    await mkdir(path.dirname(output), { recursive: true });
    await page
      .locator("[data-studio-shot] canvas")
      .screenshot({ path: output, type: "jpeg", quality: 92 });
    await page.close();
    rendered.push({ id: shot.id, output: shot.output, width: shot.width, height: shot.height });
    console.log(`✓ ${shot.id.padEnd(32)} → public${shot.output}  (${Date.now() - started} ms)`);
  }
} finally {
  await browser.close();
}

if (only.size === 0) {
  const register = {
    generatedAt: new Date().toISOString(),
    source: "/studio/[shot] — src/features/studio/shots.ts",
    licence: "Owned by NØVA (concept renders, not product photography)",
    shots: rendered,
  };
  await writeFile(
    path.join(root, "scripts", "concept-shots.json"),
    `${JSON.stringify(register, null, 2)}\n`,
  );
  console.log(`Register written: scripts/concept-shots.json (${rendered.length} shots)`);
}
