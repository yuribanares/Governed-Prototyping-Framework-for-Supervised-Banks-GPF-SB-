// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it, test } from "vitest";
import { examples } from "../src/content/examples";
import { defaultConfig as CONFIG } from "../src/default-config";
import {
  approvalPath,
  assess,
  buildRecord,
  cellSentence,
  changesBetween,
  editEffect,
  nextSteps,
  recordToMarkdown,
  whatIfSummary,
  type Framework,
} from "../src/engine";

const edit = (fn: (c: Framework) => void) => {
  const c = structuredClone(CONFIG);
  fn(c);
  return c;
};
const leave = examples.find((e) => e.id === "leave")!;
const effects = (draft: Framework, base = CONFIG) =>
  Object.fromEntries(examples.map((e) => [e.id, editEffect(base, draft, e)]).filter(([, x]) => x!.length));

describe("approval path", () => {
  it("has all ten steps in order, with a check at seven", () => {
    const path = approvalPath(CONFIG);
    expect(path.map((s) => s.id)).toEqual(["request", "intake", "platform", "technology", "design", "build", "test", "controls", "approval", "golive"]);
    expect(path.map((s) => s.checks.map((c) => c.id).join())).toEqual(["CP0", "CP1", "CP2", "CP3", "CP4", "", "", "CP5", "CP6", ""]);
  });

  it.each([
    ["Program", "no, projects only"],
    ["Project", "yes"],
    ["", "only if it is a project"],
  ])('for "%s", only CP6 depends on the kind: %s', (kind, applies) => {
    expect(approvalPath(CONFIG, kind).map((s) => s.applies)).toEqual(["yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes", applies, "yes"]);
    expect(nextSteps(CONFIG, kind).map((s) => s.applies)).toEqual(["yes", "yes", "yes", "yes", "yes", "yes", applies]);
  });

  test("the record says that CP6 does not apply to a program", () => {
    const { record } = buildRecord(CONFIG, { appVersion: "0.5.0", initiative: { title: "Example", description: "", kind: "Program" }, answers: leave.answers, mainQuestion: leave.mainQuestion });
    expect(record.nextSteps.at(-1)!.applies).toBe("no, projects only");
    expect(recordToMarkdown(CONFIG, record).match(/^- Applies: no, projects only$/gm)).toHaveLength(1);
  });
});

describe("what if", () => {
  const now = assess(CONFIG, leave);
  it("marks what differs and leaves the given answers alone", () => {
    const before = structuredClone(leave);
    const then = assess(CONFIG, { ...leave, answers: { ...leave.answers, money: 3 } });
    expect(changesBetween(now, then)).toEqual({ tier: true, advised: true, alternative: true, dataRule: true, requires: true });
    expect(whatIfSummary(now, then)).toBe(
      "The tier rises from Tier 1 to Tier 3, and the advised prototype changes from Low-code or no-code build to Clickable mock-up. What else is allowed and the data it may use also change.",
    );
    expect(whatIfSummary(then, now)).toContain("The tier falls from Tier 3 to Tier 1");
    expect(leave).toEqual(before);
  });
  it("says so when nothing changes", () => {
    expect(changesBetween(now, now)).toEqual({ tier: false, advised: false, alternative: false, dataRule: false, requires: false });
    expect(whatIfSummary(now, now)).toBe("The tier stays at Tier 1, and the advised prototype stays the same.");
  });
});

describe("advice table sentences", () => {
  it("names the question, the tier, the type and the alternative", () => {
    expect(cellSentence(CONFIG, "integration", 3)).toBe(
      "When the main question is Integration and the risk is Tier 3, the advised type is System connection test, and Coded test version is also allowed.",
    );
    expect(cellSentence(CONFIG, "workflow", 1)).toMatch(/and nothing else is allowed\.$/);
  });
  it("covers all 15 cells, and copes with an empty one", () => {
    for (const q of CONFIG.mainQuestions) for (const t of CONFIG.tiers) expect(cellSentence(CONFIG, q.id, t.level)).toMatch(/^When .*\.$/);
    expect(cellSentence(edit((c) => void delete c.advice.value!["1"]), "value", 1)).toBe("There is no advice yet for Value at Tier 1.");
  });
});

describe("effect of a Developer User edit on the six made-up examples", () => {
  it("has six complete examples that say they are made up", () => {
    expect(examples).toHaveLength(6);
    for (const e of examples) {
      expect(assess(CONFIG, e).advice, e.id).not.toBeNull();
      expect(e.description).toContain("Made-up example");
    }
  });
  it("is empty without an edit, and for an edit that touches no example", () => {
    expect(effects(CONFIG)).toEqual({});
    expect(effects(edit((c) => void (c.advice.workflow!["3"]!.advised = "M1")))).toEqual({});
  });
  it("names the changed type for the one example in the edited cell", () => {
    expect(effects(edit((c) => void (c.advice.workflow!["1"]!.advised = "M4")))).toEqual({
      leave: ["Advised type: Low-code or no-code build becomes Coded test version."],
    });
  });
  it("shows a tier change after a criterion is removed", () => {
    const d = edit((c) => void (c.criteria = c.criteria.filter((x) => !["money", "audience"].includes(x.id))));
    expect(effects(d).savings![0]).toBe("Tier: Tier 3 becomes Tier 2.");
  });
  it("shows a new tier rule text for the examples in that tier only", () => {
    expect(effects(edit((c) => void (c.tiers[0]!.requires = "A new rule.")))).toEqual({ leave: ["What Tier 1 requires changes."] });
  });
  it("explains why an example has no advice any more", () => {
    const added = edit((c) => void c.criteria.push({ ...structuredClone(c.criteria[0]!), id: "extra", label: "Extra" }));
    expect(effects(added).leave).toEqual(["No advice: it has no answer for Extra."]);
    expect(effects(edit((c) => void (c.mainQuestions = c.mainQuestions.filter((q) => q.id !== "workflow"))))).toEqual({ leave: ["No advice: its main question was removed."] });
    expect(effects(edit((c) => void (c.advice.workflow!["1"]!.advised = "")))).toEqual({ leave: ["No advice: its cell in the advice table is empty."] });
  });
  it("compares with an imported file, not with the defaults", () => {
    const base = edit((c) => void (c.advice.workflow!["1"]!.advised = "M4"));
    expect(effects(structuredClone(base), base)).toEqual({});
  });
});
