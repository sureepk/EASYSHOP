// playwright.config.js — EasyShop E2E test config.
// Run:  npm install  &&  npx playwright install chromium  &&  npm run test:e2e
// The webServer block auto-starts a static server for the app.
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  expect: { timeout: 8000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:8010",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "python3 -m http.server 8010 --bind 127.0.0.1",
    url: "http://127.0.0.1:8010/",
    reuseExistingServer: false, // never reuse a stale server from another app
    timeout: 15000,
  },
  projects: [
    // Main flows run once on a 390px phone viewport.
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 } }, testMatch: /phase1\.spec\.js/ },
    // Layout checks run at 360px, 390px and tablet widths.
    { name: "mobile-360", use: { viewport: { width: 360, height: 740 } }, testMatch: /responsive\.spec\.js/ },
    { name: "mobile-390-layout", use: { viewport: { width: 390, height: 844 } }, testMatch: /responsive\.spec\.js/ },
    { name: "tablet-768", use: { viewport: { width: 768, height: 1024 } }, testMatch: /responsive\.spec\.js/ },
  ],
});
