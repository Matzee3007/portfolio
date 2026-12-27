import { defineConfig, devices } from "@playwright/test";

/** Prüfungen im echten Browser gegen die gebaute Seite. Chromium steht für Chrome und Edge, WebKit für Safari. */
export default defineConfig({
  testDir: "browser",
  testMatch: "*.browser.ts",
  forbidOnly: true,
  fullyParallel: true,
  // Kurz warten: Fehlt ein Element, soll der Test schnell rot werden.
  expect: { timeout: 3000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:4180",
    actionTimeout: 4000,
    // Ohne Bewegung ist jedes Ergebnis sofort da. Die Animationen prüft bedienung.browser.ts eigens.
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: {
    command: "npm run preview -- --port 4180 --strictPort",
    url: "http://localhost:4180",
  },
  projects: [
    {
      name: "pc",
      testIgnore: "handy.browser.ts",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "pc-safari",
      testIgnore: "handy.browser.ts",
      use: {
        ...devices["Desktop Safari"],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "handy",
      testIgnore: "fenster.browser.ts",
      use: devices["iPhone 13"],
    },
  ],
});
