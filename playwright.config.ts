// SPDX-License-Identifier: Apache-2.0
// End-to-end tests. Run after both builds: npm run build && npm run build:offline && npm run e2e
// Two projects: the GitHub Pages build served over HTTP, and the single-file
// offline build opened from disk (file://).
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const offlineUrl = pathToFileURL(resolve("dist-offline/gpf-sb-offline.html")).href;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
  projects: [
    { name: "pages", testIgnore: /dev-server/, use: { baseURL: "http://localhost:4173/" } },
    { name: "offline", testIgnore: /dev-server/, use: { baseURL: offlineUrl } },
    // `npm run dev` smoke test: styled, no CSP errors, live reload connected.
    { name: "dev", testMatch: /dev-server/, use: { baseURL: "http://localhost:5173/" } },
  ],
  webServer: [
    { command: "npx vite preview --port 4173 --strictPort", url: "http://localhost:4173/", reuseExistingServer: true },
    { command: "npx vite --port 5173 --strictPort", url: "http://localhost:5173/", reuseExistingServer: true },
  ],
});
