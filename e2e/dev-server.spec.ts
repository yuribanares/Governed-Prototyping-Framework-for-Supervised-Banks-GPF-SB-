// SPDX-License-Identifier: Apache-2.0
// `npm run dev` must work: styled page, no CSP violations, live reload connected.
import { expect, test } from "./fixtures";

test("dev server: styled, no CSP errors, HMR connected", async ({ app, page }) => {
  const hmr: string[] = [];
  page.on("websocket", (ws) => hmr.push(ws.url()));
  const hmrLog = page.waitForEvent("console", { predicate: (m) => /\[vite\] connected/.test(m.text()), timeout: 15000 });
  await app.go("#/");
  await hmrLog;
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(250, 249, 249)");
  await expect(app.heading("Which prototype fits your initiative?")).toBeVisible();
  expect(hmr.some((u) => u.startsWith("ws://localhost:5173"))).toBe(true);
});
