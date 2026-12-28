// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "./fixtures";

const demo = [
  ["Staff leave form", "Tier 1, low risk", "Low-code or no-code build", "M3"],
  ["Loan calculator screen", "Tier 2, medium risk", "Clickable mock-up", "M2"],
  ["Bills payment feature", "Tier 3, high risk", "System connection test", "M5"],
] as const;

test("home demo: each made-up idea shows its tier and prototype at once", async ({ app, page }) => {
  await app.go("#/");
  const box = page.getByRole("region", { name: "Pick a made-up idea" });
  for (const [idea, tier, type, id] of demo) {
    await box.getByRole("radio", { name: idea }).click();
    await expect(box.getByText(tier, { exact: true })).toBeVisible();
    await expect(box.getByTestId("demo-advised")).toHaveCount(1); // the old name has faded out
    await expect(box.getByTestId("demo-advised")).toHaveText(type);
    await expect(box.locator("svg[data-drawing]")).toHaveAttribute("data-drawing", id);
  }
});

test("home demo: the button opens the full wizard with the answers filled in", async ({ app, page }) => {
  await app.go("#/");
  await page.getByRole("radio", { name: "Bills payment feature" }).click();
  await page.getByRole("button", { name: "Open this example" }).click();
  await expect(app.heading("Describe your initiative")).toBeVisible();
  await expect(page.getByLabel("Short title (required)")).toHaveValue("Bills payment feature");
  await app.next();
  await expect(page.getByRole("complementary", { name: "Risk tier" })).toContainText("5 of 5 answered");
  await app.next();
  await expect(page.getByRole("radio", { name: /^Integration/ })).toHaveAttribute("aria-checked", "true");
  await app.next("See my prototype");
  await expect(page.locator("#advised-name")).toHaveText("System connection test");
});

test("home demo: asks before it replaces answers already given", async ({ app, page }) => {
  await app.go("#/use/describe");
  await page.getByLabel("Short title (required)").fill("My own idea");
  await page.getByRole("link", { name: "Home", exact: true }).first().click();
  const asked = page.waitForEvent("dialog");
  await page.getByRole("button", { name: "Open this example" }).click();
  expect((await asked).message()).toContain("will be replaced");
  await expect(page.getByLabel("Short title (required)")).toHaveValue("Staff leave form");
});

test("risk panel: only the bar whose answer changed moves, and the reason follows", async ({ app, page }) => {
  await app.go("#/use/describe");
  await page.getByLabel("Short title (required)").fill("Example");
  await app.next();
  const panel = page.getByRole("complementary", { name: "Risk tier" });
  await app.answerRisk([1, 2, 1, 1, 1]);
  await expect(panel).toContainText("This is Tier 2 because Customer data reaches level 2.");
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const w = window as unknown as { __moved: Set<string>; __run: boolean };
    w.__moved = new Set();
    const bars = [...document.querySelectorAll<HTMLElement>("aside [data-bar]")];
    const start = bars.map((b) => b.getBoundingClientRect().top - b.parentElement!.getBoundingClientRect().top);
    const watch = () => {
      bars.forEach((b, i) => {
        const now = b.getBoundingClientRect().top - b.parentElement!.getBoundingClientRect().top;
        if (Math.abs(now - start[i]!) > 0.5) w.__moved.add(b.closest("li")!.dataset.criterion!);
      });
      requestAnimationFrame(watch);
    };
    watch();
  });
  await page.getByRole("radiogroup", { name: "Money", exact: true }).getByRole("radio", { name: /^Level 3/ }).click();
  await expect(panel).toContainText("This is Tier 3 because Money reaches level 3.");
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => [...(window as unknown as { __moved: Set<string> }).__moved])).toEqual(["money"]);
  await expect(panel.locator("[data-highest]")).toHaveCount(1);
  await expect(panel.locator("[data-highest]")).toHaveAttribute("data-criterion", "money");
});

for (const [width, height] of [
  [390, 844],
  [1366, 768],
  [1920, 1080],
] as const) {
  test(`no sideways scroll or small targets at ${width} x ${height}`, async ({ app, page }) => {
    await page.setViewportSize({ width, height });
    const check = async (label: string) => {
      const measure = () =>
        page.evaluate(() => ({
          over: document.documentElement.scrollWidth - innerWidth,
          small: [...document.querySelectorAll("#main a, #main button, #main summary, header button, header a")]
            .filter((e) => getComputedStyle(e).display !== "inline") // a link inside a sentence keeps the text's size
            .map((e) => [e.textContent?.trim(), e.getBoundingClientRect()] as const)
            .filter(([, b]) => b.width > 0 && (b.height < 43.5 || b.width < 43.5))
            .map(([t]) => t),
        }));
      // Measured once the slide between steps has ended.
      await expect.poll(measure, { message: label }).toEqual({ over: 0, small: [] });
    };
    await app.go("#/");
    await check("home");
    await app.runFlow("Example", [3, 2, 3, 3, 2], /^Integration/);
    await check("result");
    await app.tab("What happens next");
    await check("approval path");
    await page.getByRole("link", { name: "What if?" }).click();
    await expect(app.heading("What if one answer changed?")).toBeVisible();
    await check("what if");
    await page.getByRole("link", { name: "Back to my answers" }).click();
    await page.getByRole("link", { name: "See the advice table" }).click();
    await expect(app.heading("Advice table")).toBeVisible();
    await check("advice table");
    await page.goBack();
    await page.getByRole("link", { name: "Change the main question" }).click();
    await expect(app.heading("What must the prototype find out?")).toBeVisible();
    await page.getByRole("link", { name: "Back" }).filter({ visible: true }).click();
    await expect(app.heading("How risky will it be once live?")).toBeVisible();
    await check("risk");
    await app.go("#/develop");
    for (const tab of ["Risk criteria", "Main questions", "Advice table", "Tier requirements", "Preview and export"]) {
      await page.getByRole("tab", { name: new RegExp(tab) }).click();
      await check(`developer ${tab}`);
    }
  });
}
