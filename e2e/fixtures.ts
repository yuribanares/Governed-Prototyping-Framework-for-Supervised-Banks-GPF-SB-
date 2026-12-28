// SPDX-License-Identifier: Apache-2.0
// Shared fixture: every test fails on any console error or warning, page
// error, CSP violation, or request that leaves the page's own origin (or
// file:// for the offline build).
import { test as base, expect, type Page } from "@playwright/test";

export const test = base.extend<{ app: App }>({
  app: async ({ page, baseURL }, use, info) => {
    const problems: string[] = [];
    const root = baseURL!;
    const local = (u: string) =>
      u.startsWith("data:") ||
      u.startsWith("blob:") ||
      (root.startsWith("file:") ? u.startsWith("file:") : u.startsWith(new URL(root).origin) || u.startsWith(new URL(root).origin.replace(/^http/, "ws")));
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(`console ${m.type()}: ${m.text()}`);
    });
    page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
    page.on("request", (r) => {
      if (!local(r.url())) problems.push(`external request: ${r.url()}`);
    });
    page.on("dialog", (d) => void d.accept());
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`));
    });
    const app = new App(page, root);
    await use(app);
    expect(problems, `problems in ${info.title}`).toEqual([]);
  },
});
export { expect };

export const DEFAULT_CRITERIA = ["Who uses it", "Customer data", "Money", "Sharing data with outside parties", "Number of systems involved"];

export class App {
  constructor(
    readonly page: Page,
    readonly root: string,
  ) {}

  async go(hash: string) {
    await this.page.goto(this.root.replace(/#.*$/, "") + hash);
    await this.page.locator("[data-autofocus]").first().waitFor();
  }

  heading(name: string | RegExp) {
    return this.page.getByRole("heading", { level: 1, name });
  }

  async next(name: string | RegExp = "Next") {
    await this.page.getByRole("button", { name }).filter({ visible: true }).first().click();
  }

  /** Open one of the result's tabs. */
  async tab(name: string) {
    await this.page.getByRole("tab", { name }).click();
  }

  /** Choose one level per criterion, in config order (labels as on screen). */
  async answerRisk(levels: number[], names = DEFAULT_CRITERIA) {
    for (const [i, level] of levels.entries()) {
      await this.page.getByRole("radiogroup", { name: names[i], exact: true }).getByRole("radio", { name: new RegExp(`^Level ${level}`) }).click();
    }
  }

  /** Runs the Framework User flow and returns the advised type's heading text. */
  async runFlow(title: string, levels: number[], question: RegExp, criteria = DEFAULT_CRITERIA) {
    await this.go("#/use/describe");
    await this.page.getByLabel("Short title (required)").fill(title);
    await this.next();
    await expect(this.heading("How risky will it be once live?")).toBeVisible();
    await this.answerRisk(levels, criteria);
    await this.next();
    await expect(this.heading("What must the prototype find out?")).toBeVisible();
    await this.page.getByRole("radio", { name: question }).click();
    await this.next("See my prototype");
    await expect(this.heading("Your prototype")).toBeVisible();
    return this.page.locator("#advised-name");
  }
}
