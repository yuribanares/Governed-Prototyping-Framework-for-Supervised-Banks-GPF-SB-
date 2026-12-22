// SPDX-License-Identifier: Apache-2.0
// Records a short demo video: Framework User from start to result, then a
// Developer User edit and its preview. Paced so the motion is visible.
// Usage: (preview server on :4173) node scripts/demo.mjs <out.webm> [baseUrl]
// A small dot shows the pointer, because headless video has no cursor; it
// exists only in this recording script, not in the app.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { chromium } from "playwright";

const out = process.argv[2] || "delivery/screens/full-demo.webm";
const base = process.argv[3] || "http://localhost:4173/";
const tmp = join(dirname(out), ".video-tmp");
mkdirSync(dirname(out), { recursive: true });
rmSync(tmp, { recursive: true, force: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: tmp, size: { width: 1440, height: 900 } } });
await ctx.addInitScript(() => {
  window.addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    Object.assign(dot.style, {
      position: "fixed", left: "0", top: "0", width: "18px", height: "18px", marginLeft: "-9px", marginTop: "-9px",
      borderRadius: "50%", background: "rgba(31,31,31,0.28)", border: "2px solid rgba(255,255,255,0.9)",
      pointerEvents: "none", zIndex: "9999", transform: "translate(820px, 300px)",
    });
    document.body.appendChild(dot);
    document.addEventListener("mousemove", (e) => (dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`), true);
  });
});
const p = await ctx.newPage();
p.on("dialog", (d) => d.accept());
const pause = (ms) => p.waitForTimeout(ms);
const glide = async (loc) => {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await p.mouse.move(b.x + Math.min(b.width / 2, 140), b.y + b.height / 2, { steps: 24 });
};
const press = async (loc, after = 750) => {
  await glide(loc);
  await pause(200);
  await p.mouse.down();
  await pause(60);
  await p.mouse.up();
  await pause(after);
};
const smooth = async (loc) => {
  await loc.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await pause(650);
};
const tile = (group, name) => p.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name });
const nextBtn = (name = "Next") => p.getByRole("button", { name }).filter({ visible: true }).first();

// Load on another screen with its content hidden, then enter the start view
// in-app: headless capture drops frames during a page load.
const t0 = Date.now();
await p.goto(base + "#/how-to-use");
await p.locator("[data-autofocus]").waitFor();
await p.evaluate(() => {
  document.querySelector("[data-page]").style.visibility = "hidden";
});
await p.mouse.move(820, 300);
await pause(600);
const trimAt = (Date.now() - t0) / 1000 - 0.04;
await p.evaluate(() => (window.location.hash = "/"));
await pause(1500);

// Framework User
await press(p.locator("main").getByRole("link", { name: /Framework User/ }), 900);
await glide(p.getByLabel("Short title (required)"));
await p.getByLabel("Short title (required)").click();
await p.keyboard.type("Savings goal that moves money automatically", { delay: 25 });
await pause(400);
await press(nextBtn(), 900);
await press(tile("Who uses it", /^Level 3/), 700);
await press(tile("Customer data", /^Level 2/), 700);
await smooth(tile("Money", /^Level 3/));
await press(tile("Money", /^Level 3/), 700);
await smooth(tile("Sharing data with outside parties", /^Level 1/));
await press(tile("Sharing data with outside parties", /^Level 1/), 500);
await press(tile("Number of systems involved", /^Level 2/), 700);
await smooth(nextBtn());
await press(nextBtn(), 900);
await press(p.getByRole("radio", { name: /^Value/ }), 700);
await press(nextBtn("See my prototype"), 1600);
await smooth(p.getByRole("button", { name: "Next steps at each approval step" }));
await press(p.getByRole("button", { name: "Next steps at each approval step" }), 1200);

// Developer User: add a main question, complete its advice row, preview it.
await p.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(500);
await press(p.getByRole("navigation", { name: "Modes" }).getByRole("link", { name: "Developer User" }), 1000);
await press(p.getByRole("tab", { name: /Main questions/ }), 600);
await smooth(p.getByRole("button", { name: "Add a main question" }));
await press(p.getByRole("button", { name: "Add a main question" }), 500);
await p.getByLabel("Name").last().fill("");
await p.keyboard.type("Compliance", { delay: 40 });
await p.getByLabel("Help text").last().click();
await p.keyboard.type("Does it meet the rules?", { delay: 25 });
await pause(600);
await p.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(600);
await press(p.getByRole("tab", { name: /Advice table/ }), 600);
const row = p.getByRole("region", { name: /^Compliance/ });
await smooth(row);
for (const lv of ["Level 1 (low)", "Level 2 (medium)", "Level 3 (high)"]) {
  const cell = row.getByRole("group", { name: `Compliance, ${lv}` });
  await glide(cell.getByLabel("Advised type"));
  await cell.getByLabel("Advised type").selectOption("M2");
  await cell.getByLabel("Data rule").fill("Example data only.");
  await pause(400);
}
await p.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(700);
await press(p.getByRole("button", { name: "Preview as Framework User" }), 1000);
await p.getByLabel("Short title (required)").fill("Example form");
await press(nextBtn(), 800);
for (const g of ["Who uses it", "Customer data", "Money", "Sharing data with outside parties", "Number of systems involved"]) {
  await tile(g, /^Level 1/).click();
}
await pause(500);
await smooth(nextBtn());
await press(nextBtn(), 900);
await smooth(p.getByRole("radio", { name: /^Compliance/ }));
await press(p.getByRole("radio", { name: /^Compliance/ }), 600);
await smooth(nextBtn("See my prototype"));
await press(nextBtn("See my prototype"), 2000);

const video = p.video();
await ctx.close();
await browser.close();
const src = await video.path();
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", trimAt.toFixed(2), "-i", src, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "32", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-an", out]);
rmSync(tmp, { recursive: true, force: true });
console.log("saved", out);
