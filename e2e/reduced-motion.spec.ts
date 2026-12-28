// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce" });

/**
 * With reduced motion, no transform may run: sample every element's computed
 * transform on each frame during entrances, step changes, tier changes and
 * the result reveal, and require that none changes.
 */
test("reduced motion: no transforms run", async ({ app, page }) => {
  await page.addInitScript(() => {
    const seen = new Map<Element, string>();
    const changed: string[] = [];
    (window as unknown as { __changed: string[] }).__changed = changed;
    const sample = () => {
      for (const el of document.querySelectorAll("body *")) {
        const t = getComputedStyle(el).transform;
        const prev = seen.get(el);
        if (prev !== undefined && prev !== t) changed.push(`${el.tagName}.${(el.className as unknown as string).toString().slice(0, 40)}: ${prev} -> ${t}`);
        seen.set(el, t);
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await app.go("#/");
  await page.waitForTimeout(500);
  await page.getByRole("radio", { name: "Bills payment feature" }).click();
  await page.waitForTimeout(400);
  await app.runFlow("Example", [1, 2, 3, 1, 1], /^Value/);
  await page.waitForTimeout(800);
  await app.tab("What happens next");
  await app.next("Next step");
  await app.tab("Why this one");
  await page.getByRole("link", { name: "Change the main question" }).click();
  await page.waitForTimeout(500);
  await app.next("See my prototype");
  await page.getByRole("link", { name: "What if?" }).click();
  await page.waitForTimeout(500);
  await page.getByRole("radio").first().click();
  await page.getByRole("link", { name: "Advice table" }).click();
  await page.waitForTimeout(500);
  const changed = await page.evaluate(() => (window as unknown as { __changed: string[] }).__changed);
  expect(changed).toEqual([]);
});
