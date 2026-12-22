// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

async function audit(page: import("@playwright/test").Page, label: string) {
  await page.waitForTimeout(700); // let entrances settle
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

for (const [hash, label] of [
  ["#/", "start"],
  ["#/use/describe", "describe"],
  ["#/about", "about"],
  ["#/how-to-use", "how to use"],
] as const) {
  test(`axe: ${label}`, async ({ app, page }) => {
    await app.go(hash);
    await audit(page, label);
  });
}

test("axe: risk, main question and result, with answers", async ({ app, page }) => {
  await app.go("#/use/describe");
  await page.getByLabel("Short title (required)").fill("Example");
  await app.next();
  await app.answerRisk([2, 1, 1, 2, 2]);
  await audit(page, "risk");
  await app.next();
  await page.getByRole("radio", { name: /^Integration/ }).click();
  await audit(page, "main question");
  await app.next("See my prototype");
  await page.getByRole("button", { name: "Next steps at each approval step" }).click();
  await audit(page, "result");
});

test("axe: every Developer User tab, with an open item and an error", async ({ app, page }) => {
  await app.go("#/develop");
  await page.getByRole("button", { name: "Who uses it", exact: false }).first().click();
  for (const tab of ["Risk criteria", "Main questions", "Advice table", "Tier requirements", "Preview and export"]) {
    await page.getByRole("tab", { name: new RegExp(tab) }).click();
    if (tab === "Main questions") await page.getByRole("button", { name: "Add a main question" }).click();
    await audit(page, `developer ${tab}`);
  }
});

test("axe: mobile menu sheet", async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.go("#/use/describe");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await audit(page, "menu");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});
