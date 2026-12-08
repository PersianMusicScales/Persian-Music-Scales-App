const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests",
  timeout: 45000,
  expect: { timeout: 10000 },
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure" },
  testIgnore: "**/webkit-audio.spec.cjs",
  // CI uses full Chromium in its newer headless mode, not the standalone
  // headless shell that crashed during audio/browser-context teardown.
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"], ...(process.env.CI ? { channel: "chromium" } : {}) } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"], ...(process.env.CI ? { channel: "chromium" } : {}) } },
    { name: "webkit-audio", testIgnore: [], testMatch: ["**/webkit-audio.spec.cjs", "**/scale-piano.spec.cjs", "**/isfahan-theme.spec.cjs"], use: { ...devices["Desktop Safari"] } }
  ],
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1",
    url: "http://127.0.0.1:4173/index.html",
    reuseExistingServer: !process.env.CI,
    timeout: 30000
  }
});
