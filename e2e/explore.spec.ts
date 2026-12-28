// SPDX-License-Identifier: Apache-2.0
// The approval path, What if, the advice table, the effect of an edit, and the
// one-page summary.
import { expect, test } from "./fixtures";

test("approval path: step through from the request to going live", async ({ app, page }) => {
  await app.runFlow("Example", [1, 1, 1, 1, 1], /^Workflow/);
  await app.tab("What happens next");
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByRole("button", { name: "Previous step" })).toBeDisabled();
  const checks = ["CP0", "CP1", "CP2", "CP3", "CP4", null, null, "CP5", "CP6", null];
  for (const [i, cp] of checks.entries()) {
    await expect(panel).toContainText(`Step ${i + 1} of 10`);
    if (cp) {
      await expect(panel.getByText(`Check ${cp}`)).toBeVisible();
      await expect(panel.getByText("Rule it supports")).toBeVisible();
    } else await expect(panel).toContainText("No extra check from this framework.");
    if (cp === "CP6") await expect(panel).toContainText("A program does not need it.");
    if (i < 9) await panel.getByRole("button", { name: "Next step" }).click();
  }
  await expect(panel.getByRole("button", { name: "Next step" })).toBeDisabled();
  // Any stop on the line can be chosen.
  await panel.getByRole("button", { name: /Platform review/ }).click();
  await expect(panel).toContainText("Step 3 of 10");
  await expect(panel.locator('[aria-current="step"]')).toContainText("CP2");
});

for (const [kind, text] of [
  ["Program", "You said this is a program, so it does not apply."],
  ["Project", null],
] as const) {
  test(`approval path: CP6 for a ${kind.toLowerCase()}`, async ({ app, page }) => {
    await app.go("#/use/describe");
    await page.getByLabel("Short title (required)").fill("Example");
    await page.getByRole("radio", { name: kind }).click();
    await app.next();
    await app.answerRisk([1, 1, 1, 1, 1]);
    await app.next();
    await page.getByRole("radio", { name: /^Value/ }).click();
    await app.next("See my prototype");
    await app.tab("What happens next");
    const panel = page.getByRole("tabpanel");
    await panel.getByRole("button", { name: /Product approval/ }).click();
    await expect(panel).toContainText("Check CP6");
    if (text) await expect(panel).toContainText(text);
    else await expect(panel).not.toContainText("This step is for projects only.");
  });
}

test("what if: compares one changed answer and keeps the user's own", async ({ app, page }) => {
  await app.runFlow("Example", [1, 1, 1, 1, 1], /^Workflow/);
  await page.getByRole("link", { name: "What if?" }).click();
  await expect(app.heading("What if one answer changed?")).toBeVisible();
  const row = (id: string) => page.locator(`[data-row="${id}"]`);
  await expect(page.locator("[data-changed]")).toHaveCount(0);

  await page.getByLabel("Answer to change").selectOption({ label: "Money" });
  await page.getByRole("radio", { name: /^Level 3/ }).click();
  await expect(page.getByText("The tier rises from Tier 1 to Tier 3")).toBeVisible();
  await expect(row("advised").getByRole("cell")).toHaveText(["Low-code or no-code build", "Clickable mock-up"]);
  await expect(row("advised")).toContainText("Changed");

  // Another question starts from the user's own answers again: one change at a time.
  await page.getByLabel("Answer to change").selectOption({ label: "Main question" });
  await expect(page.locator("[data-changed]")).toHaveCount(0);
  await page.getByRole("radio", { name: /^Value/ }).click();
  await expect(row("tier")).toContainText("Same");
  await expect(row("advised").getByRole("cell")).toHaveText(["Low-code or no-code build", "Sketch or wireframe"]);

  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.locator("[data-changed]")).toHaveCount(0);
  await page.getByRole("radio", { name: /^Value/ }).click();
  await page.getByRole("link", { name: "Back to my answers" }).click();
  await expect(page.locator("#advised-name")).toHaveText("Low-code or no-code build");
  await expect(page.getByRole("tabpanel")).toContainText("Main question: Workflow");
});

test("what if: without answers it says what is missing", async ({ app, page }) => {
  await app.go("#/use/what-if");
  await expect(page.getByText("A few answers are still needed first.")).toBeVisible();
});

test("advice table: pointer and keyboard explain a cell and mark its row and column", async ({ app, page }) => {
  // Some browsers report no movement for the first move onto a page.
  await page.addInitScript(() => {
    for (const k of ["movementX", "movementY"]) Object.defineProperty(MouseEvent.prototype, k, { get: () => 0 });
  });
  await app.go("#/advice-table");
  const says = page.getByTestId("cell-sentence");
  const cell = (r: number, c: number) => page.locator(`[data-cell="${r}-${c}"]`);
  await cell(4, 2).hover();
  await expect(says).toContainText("main question is Integration and the risk is Tier 3, the advised type is System connection test");
  await expect(page.locator("th[data-on]")).toHaveText([/Tier 3/, "Integration"]);
  await cell(2, 0).focus();
  await expect(says).toContainText("main question is Workflow and the risk is Tier 1, the advised type is Low-code or no-code build");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(cell(3, 1)).toBeFocused();
  await expect(says).toContainText("main question is Technical feasibility and the risk is Tier 2");
  await expect(page.getByText("Your result")).toHaveCount(0);
});

test("advice table: the result links to its own cell", async ({ app, page }) => {
  await app.runFlow("Example", [2, 1, 1, 2, 2], /^Integration/);
  await page.getByRole("link", { name: "See the advice table" }).click();
  await expect(page.getByTestId("cell-sentence")).toContainText("This is your result.");
  await expect(page.locator('[data-cell="4-1"]')).toContainText("Your result");
});

test("advice table: a phone shows one risk level at a time", async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.go("#/advice-table");
  await expect(page.getByRole("table")).toBeHidden();
  await expect(page.locator("main li button")).toHaveCount(5);
  await page.getByRole("radio", { name: /Tier 3/ }).click();
  await page.getByRole("button", { name: /^Workflow/ }).click();
  await expect(page.getByTestId("cell-sentence")).toContainText("main question is Workflow and the risk is Tier 3, the advised type is Clickable mock-up");
});

test("developer: an edit shows at once which made-up examples change", async ({ app, page }) => {
  await app.go("#/develop");
  const box = page.getByRole("region", { name: "Effect of your edits" });
  await expect(box).toContainText("No edits yet.");
  await page.getByRole("tab", { name: /Advice table/ }).click();
  const level = (q: RegExp, l: string) => page.getByRole("region", { name: q }).getByRole("group", { name: new RegExp(`Level ${l}`) });
  await level(/^Workflow/, "3").getByLabel("Advised type").selectOption("M1");
  await expect(box).toContainText("None of the 6 made-up examples changes. Other initiatives may still be affected.");
  await level(/^Integration/, "3").getByLabel("Advised type").selectOption("M4");
  await expect(box).toContainText("1 of 6 made-up examples changes: Bills payment feature.");
  await box.getByRole("button", { name: "Show what changes" }).click();
  await expect(box).toContainText("Advised type: System connection test becomes Coded test version.");
  await page.getByRole("button", { name: "Reset to the GPF-SB defaults" }).click();
  await expect(box).toContainText("No edits yet.");
});

test("print: one page on A4 and Letter, even with the longest text", async ({ app, page }) => {
  await app.runFlow("Made-up title that is as long as it can be ".repeat(4).slice(0, 120), [3, 3, 3, 3, 3], /^Integration/);
  await page.getByRole("link", { name: "Change the main question" }).click();
  await page.getByRole("link", { name: "Back" }).filter({ visible: true }).click();
  await page.getByRole("link", { name: "Back" }).filter({ visible: true }).click();
  const description = page.getByLabel(/Short description/);
  const max = Number((await description.getAttribute("maxlength")) ?? 600);
  await description.fill("This made-up text fills the box. ".repeat(60).slice(0, max));
  await app.next();
  await app.next();
  await app.next("See my prototype");
  await expect(page.locator("#advised-name")).toBeVisible();
  for (const format of ["A4", "Letter"]) {
    const pdf = (await page.pdf({ format })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page[^s]/g), format).toHaveLength(1);
  }
});
