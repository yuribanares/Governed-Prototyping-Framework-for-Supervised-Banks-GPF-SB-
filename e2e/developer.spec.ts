// SPDX-License-Identifier: Apache-2.0
import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("developer: add a main question, complete its advice row, preview it, then export", async ({ app, page }) => {
  await app.go("#/develop");
  await expect(app.heading("Adapt the framework")).toBeVisible();

  await page.getByRole("tab", { name: /Main questions/ }).click();
  await page.getByRole("button", { name: "Add a main question" }).click();
  const name = page.getByLabel("Name").last();
  await expect(name).toBeFocused();
  await name.fill("Compliance");
  await page.getByLabel("Help text").last().fill("Does it meet the rules?");

  // The new empty advice row is flagged, and errors block preview and download.
  await expect(page.getByText("6 errors, 1 warning")).toBeVisible();
  await expect(page.getByRole("button", { name: "Preview as Framework User" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Download framework.json" })).toBeDisabled();
  await page.getByRole("tab", { name: /Advice table/ }).click();
  const row = page.getByRole("region", { name: /^Compliance/ });
  await expect(row.getByText("choose the advised prototype type").first()).toBeVisible();
  for (const level of ["Level 1 (low)", "Level 2 (medium)", "Level 3 (high)"]) {
    const cell = row.getByRole("group", { name: `Compliance, ${level}` });
    await cell.getByLabel("Advised type").selectOption("M2");
    await cell.getByLabel("Data rule").fill("Example data only.");
  }
  // Only the warning (version unchanged) is left; set a version to clear it.
  await page.getByRole("tab", { name: /Preview and export/ }).click();
  await expect(page.getByText("0 errors, 1 warning")).toBeVisible();
  await page.getByLabel("Version", { exact: true }).fill("1.0.0");
  await expect(page.getByText("No problems found.")).toBeVisible();

  // Preview runs the wizard with the edited framework.
  await page.getByRole("button", { name: "Preview as Framework User" }).click();
  await expect(page.getByText("Previewing your edited framework")).toBeVisible();
  const advised = await app.runFlow("Example form", [1, 1, 1, 1, 1], /^Compliance/);
  await expect(advised).toContainText("Clickable mock-up");
  await page.getByRole("button", { name: "Back to Developer User" }).click();
  await expect(app.heading("Adapt the framework")).toBeVisible();
  await expect(page.getByText("Previewing your edited framework")).toHaveCount(0);

  // Export.
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download framework.json" }).click()]);
  expect(dl.suggestedFilename()).toBe("framework.json");
  const cfg = JSON.parse(await readFile((await dl.path())!, "utf8"));
  expect(cfg.metadata.version).toBe("1.0.0");
  expect(cfg.mainQuestions.at(-1)).toEqual({ id: "compliance", label: "Compliance", asks: "Does it meet the rules?" });
  expect(cfg.advice.compliance["3"]).toEqual({ advised: "M2", alternative: null, dataRule: "Example data only." });
  await expect(page.getByText("Edits not downloaded yet")).toHaveCount(0);
});

test("developer: criteria and tiers can be edited and reordered", async ({ app, page }) => {
  await app.go("#/develop");
  await page.getByRole("button", { name: "Move Who uses it down" }).click();
  await expect(page.getByRole("region").first()).toHaveAccessibleName("Customer data");
  await page.getByRole("button", { name: "Customer data", exact: false }).first().click();
  await page.getByLabel("Level 2 help text (optional)").fill("Shown on screen but not stored.");
  await page.getByRole("tab", { name: /Tier requirements/ }).click();
  await page.getByLabel("What it requires").nth(2).fill("Committee review and a board note before the production build starts.");
  await expect(page.getByText("Edits not downloaded yet")).toBeVisible();
  await page.getByRole("button", { name: "Reset to the GPF-SB defaults" }).click();
  await expect(page.getByText("Edits not downloaded yet")).toHaveCount(0);
});

test("developer: an edited status is shown in the preview and in the record", async ({ app, page }) => {
  await app.go("#/develop");
  await page.getByRole("tab", { name: /Preview and export/ }).click();
  await page.getByLabel("Status").fill("Our own trial draft.");
  await page.getByRole("button", { name: "Preview as Framework User" }).click();
  await expect(app.heading("Describe your initiative")).toBeVisible();
  await page.getByLabel("Short title (required)").fill("Made-up example");
  await app.next();
  await app.answerRisk([1, 1, 1, 1, 1]);
  await app.next();
  await page.getByRole("radio", { name: /^Value/ }).click();
  await app.next("See my prototype");
  // Once in the top bar and once under the result.
  await expect(page.getByText("Framework content v0.3.1. Our own trial draft.").filter({ visible: true })).toHaveCount(2);
  // The one-page summary shows it too, and still says that it is not bank policy.
  await expect(page.locator("[data-print-record]")).toContainText("Draft, not bank policy. App v0.5.0 (draft). Framework content v0.3.1. Our own trial draft.");
  await expect(page.getByText("Under expert review", { exact: false })).toHaveCount(0);
});
