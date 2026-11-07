import { defineConfig, devices } from "@playwright/test";

// Locally we drive the installed Chrome (no browser download). CI: PW_CHANNEL=chromium.
const channel = process.env.PW_CHANNEL ?? "chrome";
const port = Number(process.env.PW_PORT ?? 3100);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"]],
  timeout: 45_000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /no-webgl/,
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testIgnore: /no-webgl/,
      use: { ...devices["Pixel 7"], channel },
    },
    {
      name: "no-webgl",
      testMatch: /no-webgl/,
      use: {
        ...devices["Desktop Chrome"],
        channel,
        launchOptions: { args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] },
      },
    },
  ],
});
