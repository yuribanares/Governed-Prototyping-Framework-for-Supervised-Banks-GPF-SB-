// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "./fixtures";

test("importing an invalid framework.json shows the problems and changes nothing", async ({ app, page }) => {
  await app.go("#/develop");
  const bad = { metadata: { name: "Broken", shortName: "B", version: "v1", status: "x" }, gate: [] };
  await page.getByTestId("import-input").setInputFiles({ name: "broken.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bad)) });
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("broken.json was not imported");
  await expect(alert).toContainText("metadata.version: must be a semantic version");
  await expect(alert).toContainText("gate: is not a known setting");
  await expect(page.getByText("Working on: GPF-SB defaults")).toBeVisible();

  await page.getByTestId("import-input").setInputFiles({ name: "not-json.json", mimeType: "application/json", buffer: Buffer.from("{ nope") });
  await expect(alert).toContainText("The file is not valid JSON");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(alert).toHaveCount(0);
});

test("an over-size file is refused before it is read", async ({ app, page }) => {
  await app.go("#/develop");
  await page.getByTestId("import-input").setInputFiles({ name: "big.json", mimeType: "application/json", buffer: Buffer.alloc(1_100_000, 32) });
  await expect(page.getByRole("alert")).toContainText("The file is larger than 1 MB.");
});

test("importing a valid framework.json replaces the working copy", async ({ app, page }) => {
  await app.go("#/develop");
  const cfg = JSON.parse(await (await import("node:fs/promises")).readFile("config/framework.json", "utf8"));
  cfg.metadata.version = "2.0.0";
  cfg.criteria[0].label = "Users when live";
  await page.getByTestId("import-input").setInputFiles({ name: "mine.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(cfg)) });
  await expect(page.getByText("Working on: mine.json")).toBeVisible();
  await expect(page.getByRole("region", { name: "Users when live" })).toBeVisible();
});
