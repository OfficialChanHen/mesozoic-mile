import { defineConfig, devices } from "@playwright/test";

// Set BASE_URL to run the same suite against a deployed site.
const local = "http://localhost:3124";
const baseURL = process.env.BASE_URL ?? local;
const chrome = devices["Desktop Chrome"];
const touch = { ...chrome, isMobile: true, hasTouch: true };

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: { baseURL, trace: "retain-on-failure", locale: "en-US",
    // Software rendering, so the landscape draws on machines with no graphics card.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  // Phones first. 664px is a phone's height with the browser bars showing.
  projects: [
    { name: "phone", use: { ...touch, viewport: { width: 390, height: 664 } } },
    { name: "small-phone", testMatch: /(responsive|first-visit)\.spec\.ts/, use: { ...touch, viewport: { width: 320, height: 568 } } },
    { name: "tablet", testMatch: /responsive\.spec\.ts/, use: { ...touch, viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { ...chrome, viewport: { width: 1280, height: 800 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run build && npm run start -- -p 3124", url: local, reuseExistingServer: !process.env.CI, timeout: 180_000 },
});
