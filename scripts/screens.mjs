// SPDX-License-Identifier: Apache-2.0
// Captures every view at 1440x900 and 390x844 (device scale 2).
// Usage: npm run build && npx vite preview --port 4173 &  then
//        node scripts/screens.mjs <outDir> [baseUrl]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const out = process.argv[2] || "delivery/screens";
const base = process.argv[3] || "http://localhost:4173/";
mkdirSync(out, { recursive: true });

const SIZES = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

async function page(browser, size) {
  const ctx = await browser.newContext({ viewport: SIZES[size], deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on("dialog", (d) => d.accept());
  return p;
}

const settle = (p, ms = 900) => p.waitForTimeout(ms);
const go = async (p, hash) => {
  await p.goto(base + hash);
  await p.locator("[data-autofocus]").first().waitFor();
  await settle(p);
};
const next = (p, name = "Next") => p.getByRole("button", { name }).filter({ visible: true }).first().click();
const answer = async (p, levels) => {
  const names = ["Who uses it", "Customer data", "Money", "Sharing data with outside parties", "Number of systems involved"];
  for (const [i, lv] of levels.entries()) {
    await p.getByRole("radiogroup", { name: names[i], exact: true }).getByRole("radio", { name: new RegExp(`^Level ${lv}`) }).click();
  }
};
const shot = async (p, name, size, full = size === "mobile") => {
  await p.mouse.move(0, 0);
  await p.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await settle(p, 400);
  if (full) {
    // Grow the viewport to the page height, so pinned bars sit where a reader meets them.
    const vp = p.viewportSize();
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width: vp.width, height: h });
    await settle(p, 300);
    await p.screenshot({ path: join(out, `${name}-${size}.png`), clip: { x: 0, y: 0, width: vp.width, height: h } });
    await p.setViewportSize(vp);
  } else {
    await p.screenshot({ path: join(out, `${name}-${size}.png`) });
  }
  console.log("saved", `${name}-${size}.png`);
};

const browser = await chromium.launch();
for (const size of ["desktop", "mobile"]) {
  const p = await page(browser, size);
  await go(p, "#/");
  await shot(p, "01-start", size);
  await go(p, "#/use/describe");
  await p.getByLabel("Short title (required)").fill("Live exchange rates in the app");
  await shot(p, "02-describe", size);
  await next(p);
  await settle(p);
  await answer(p, [2, 1, 1]);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, "03-risk", size);
  await answer(p, [2, 1, 1, 2, 2]);
  await next(p);
  await settle(p);
  await p.getByRole("radio", { name: /^Integration/ }).click();
  await shot(p, "04-main-question", size);
  await next(p, "See my prototype");
  await settle(p, 1400);
  await shot(p, "05-result", size);
  await p.getByRole("tab", { name: "What happens next" }).click();
  await next(p, "Next step");
  await shot(p, "06-result-path", size, true);
  await p.getByRole("link", { name: "What if?" }).click();
  await settle(p);
  await p.getByLabel("Answer to change").selectOption({ label: "Main question" });
  await p.getByRole("radio", { name: /^Workflow/ }).click();
  await shot(p, "07-what-if", size, true);
  await p.getByRole("link", { name: "Back to my answers" }).click();
  await settle(p);
  await p.getByRole("link", { name: "See the advice table" }).click();
  await settle(p);
  await shot(p, "08-advice-table", size);

  await go(p, "#/develop");
  await shot(p, "09-developer-criteria", size);
  await p.getByRole("button", { name: "Who uses it", exact: false }).first().click();
  await p.getByLabel("Name").first().scrollIntoViewIfNeeded();
  await shot(p, "10-developer-criterion-open", size, false);
  await p.getByRole("tab", { name: /Main questions/ }).click();
  await p.getByRole("button", { name: "Add a main question" }).click();
  await p.getByLabel("Name").last().fill("Compliance");
  await settle(p, 300);
  await shot(p, "11-developer-main-questions", size, false);
  await p.getByRole("tab", { name: /Advice table/ }).click();
  await p.getByRole("region", { name: /^Compliance/ }).scrollIntoViewIfNeeded();
  await shot(p, "12-developer-advice-flagged", size, false);
  await p.getByRole("tab", { name: /Tier requirements/ }).click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, "13-developer-tiers", size);
  await p.getByRole("tab", { name: /Preview and export/ }).click();
  await shot(p, "14-developer-preview-export", size);
  await p.getByTestId("import-input").setInputFiles({ name: "broken.json", mimeType: "application/json", buffer: Buffer.from('{"metadata":{"version":"v1"}}') });
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, "15-developer-import-error", size, false);
  await p.getByRole("button", { name: "Reset to the GPF-SB defaults" }).click();
  await p.getByRole("button", { name: "Preview as Framework User" }).click();
  await settle(p);
  await shot(p, "16-preview-mode", size, false);
  await p.getByRole("button", { name: "Back to Developer User" }).click();

  await go(p, "#/about");
  await shot(p, "17-about", size);
  await go(p, "#/how-to-use");
  await shot(p, "18-how-to-use", size);
  if (size === "mobile") {
    await p.getByRole("button", { name: "Open menu" }).click();
    await settle(p, 500);
    await shot(p, "19-menu", size, false);
  } else {
    await p.getByRole("button", { name: "Collapse navigation" }).click();
    await settle(p, 500);
    await shot(p, "19-rail-collapsed", size);
  }
  await p.context().close();
}
await browser.close();
