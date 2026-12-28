// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "./fixtures";

// The three made-up examples from the v0.3 tests, end to end in the browser.
test("staff leave-request form gives a Low-code build", async ({ app }) => {
  const advised = await app.runFlow("Staff leave-request form", [1, 1, 1, 1, 1], /^Workflow/);
  await expect(advised).toContainText("Low-code or no-code build");
  await app.tab("What you may use");
  await expect(app.page.getByText("Nothing else. Use the advised type.")).toBeVisible();
  await app.tab("What happens next");
  await expect(app.page.getByRole("tabpanel")).toContainText("Only the product owner's recorded self-check.");
});

test("live exchange rates in the app gives a Connection test", async ({ app }) => {
  const advised = await app.runFlow("Live exchange rates in the app", [2, 1, 1, 2, 2], /^Integration/);
  await expect(advised).toContainText("System connection test");
  await app.tab("What happens next");
  await expect(app.page.getByRole("heading", { name: "What Tier 2 requires" })).toBeVisible();
});

test("a savings goal that moves money automatically gives a Sketch or Mock-up", async ({ app }) => {
  const advised = await app.runFlow("Savings goal that moves money automatically", [3, 2, 3, 1, 2], /^Value/);
  await expect(advised).toContainText("Sketch or wireframe");
  await app.tab("What you may use");
  await expect(app.page.getByRole("region", { name: "Also allowed" })).toContainText("Clickable mock-up");
  await app.tab("What happens next");
  await expect(app.page.getByRole("tabpanel")).toContainText(
    "Committee review at the existing first approval (business intake), before the production build starts.",
  );
});

test("result: tabs, downloads, print and start over", async ({ app, page }) => {
  await app.runFlow("Staff leave-request form", [1, 1, 1, 1, 1], /^Workflow/);
  // One tab at a time, by mouse and by arrow keys.
  const panel = page.getByRole("tabpanel");
  await expect(panel).toHaveCount(1);
  await expect(panel).toContainText("This is Tier 1 because every answer is at level 1.");
  await page.getByRole("tab", { name: "Why this one" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel).toContainText("made-up or masked data only");
  await expect(panel).toContainText("Masked data is real data with identifying details hidden.");
  await page.keyboard.press("ArrowRight");
  for (const cp of ["CP0", "CP1", "CP2", "CP3", "CP4", "CP5", "CP6"]) await expect(panel).toContainText(cp);
  await expect(panel).toHaveCount(1);
  // Read-only: no form fields on the result.
  await expect(page.locator("main input, main textarea, main select")).toHaveCount(0);

  const [md] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download Markdown" }).click()]);
  expect(md.suggestedFilename()).toMatch(/^gpfsb-record-staff-leave-request-form-\d{4}-\d{2}-\d{2}\.md$/);
  const [json] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download JSON" }).click()]);
  const record = JSON.parse(await (await import("node:fs/promises")).readFile((await json.path())!, "utf8"));
  expect(Object.keys(record)).toEqual(["recordType", "app", "framework", "createdAt", "initiative", "risk", "mainQuestion", "advice", "nextSteps"]);
  expect(record.advice.advised.id).toBe("M3");
  expect(record.app.version).toBe("0.4.1");
  expect(record.framework.version).toBe("0.3.1");
  await expect(page.getByText("App v0.4.1 (draft). Framework content v0.3.1. Under expert review. Not bank policy.").first()).toBeVisible();
  await expect(page.getByText(/Pre-release v0\.3/)).toHaveCount(0);

  await page.evaluate(() => {
    (window as unknown as { __printed: boolean }).__printed = false;
    window.print = () => ((window as unknown as { __printed: boolean }).__printed = true);
  });
  await page.getByRole("button", { name: "Print or save as PDF" }).click();
  expect(await page.evaluate(() => (window as unknown as { __printed: boolean }).__printed)).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("navigation", { name: "Modes" })).toBeHidden();
  // On paper the whole record appears, not only the open tab.
  const paper = page.locator("[data-print-record]");
  await expect(paper).toBeVisible();
  for (const text of ["Low-code or no-code build (M3)", "CP0", "CP6", "BSP area: Audit and operational resilience", "Provided \"as is\""]) await expect(paper).toContainText(text);
  await expect(page.getByRole("tablist")).toBeHidden();
  await expect(page.getByText("Under expert review. Not bank policy.").last()).toBeVisible();
  await page.emulateMedia({ media: "screen" });

  await page.getByRole("button", { name: "Start over" }).click();
  await expect(app.heading("Describe your initiative")).toBeVisible();
  await expect(page.getByLabel("Short title (required)")).toHaveValue("");
});

test("keyboard only: the whole wizard", async ({ app, page }) => {
  await app.go("#/");
  const k = page.keyboard;
  // Skip link, then the Framework User card.
  await page.locator("main").getByRole("link", { name: /Framework User/ }).focus();
  await k.press("Enter");
  await expect(app.heading("Describe your initiative")).toBeFocused();
  await k.press("Tab");
  await expect(page.getByLabel("Short title (required)")).toBeFocused();
  await k.type("Staff leave-request form");
  await page.getByRole("button", { name: "Next" }).filter({ visible: true }).focus();
  await k.press("Enter");
  await expect(app.heading("How risky will it be once live?")).toBeFocused();
  // Each criterion: Tab into the group, Space chooses the focused level.
  for (let i = 0; i < 5; i++) {
    await k.press("Tab");
    await expect(page.locator('[role="radio"]:focus')).toHaveCount(1);
    await k.press("Space");
  }
  await expect(page.getByRole("complementary", { name: "Risk tier" })).toContainText("Tier 1");
  await k.press("Tab"); // Back
  await k.press("Tab"); // Next
  await expect(page.getByRole("button", { name: "Next" }).filter({ visible: true })).toBeFocused();
  await k.press("Enter");
  await expect(app.heading("What must the prototype find out?")).toBeFocused();
  await k.press("Tab");
  await k.press("ArrowDown", { delay: 60 });
  await k.press("ArrowDown", { delay: 60 }); // Workflow (arrow keys move and choose)
  await expect(page.getByRole("radio", { name: /^Workflow/ })).toHaveAttribute("aria-checked", "true");
  await k.press("Tab");
  await k.press("Tab");
  await expect(page.getByRole("button", { name: "See my prototype" }).filter({ visible: true })).toBeFocused();
  await k.press("Enter");
  await expect(app.heading("Your prototype")).toBeFocused();
  await expect(page.locator("#advised-name")).toContainText("Low-code or no-code build");
});
