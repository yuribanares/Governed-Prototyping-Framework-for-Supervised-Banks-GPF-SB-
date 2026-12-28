// SPDX-License-Identifier: Apache-2.0
// Tests for v0.4: Developer User edits, the issues list, imports and record builders.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  addCriterion,
  addMainQuestion,
  buildRecord,
  configToJson,
  lintConfig,
  makeId,
  moveCriterion,
  moveMainQuestion,
  parseConfigText,
  recordFileName,
  recordToJson,
  recordToMarkdown,
  removeCriterion,
  removeMainQuestion,
  setAdviceCell,
  updateCriterion,
  updateCriterionLevel,
  updateMainQuestion,
  updateMetadata,
  updateTier,
  validateConfig,
  type Framework,
} from "@/engine";

const CONFIG = JSON.parse(readFileSync(new URL("../config/framework.json", import.meta.url), "utf8")) as Framework;
const errorsOf = (c: Framework) => lintConfig(c, CONFIG).filter((i) => i.severity === "error");

describe("developer edits", () => {
  test("edits never change the input configuration", () => {
    const before = JSON.stringify(CONFIG);
    addCriterion(CONFIG);
    addMainQuestion(CONFIG);
    updateTier(CONFIG, 1, { requires: "x" });
    expect(JSON.stringify(CONFIG)).toBe(before);
  });

  test("adding a main question adds an empty advice row that is flagged until completed", () => {
    let c = addMainQuestion(CONFIG, "Compliance");
    const q = c.mainQuestions.at(-1)!;
    expect(q.id).toBe("compliance");
    expect(Object.keys(c.advice[q.id]!)).toEqual(["1", "2", "3"]);
    const errs = errorsOf(c);
    expect(errs.some((e) => e.area === "advice" && e.message === 'Advice for "Compliance" at level 1: choose the advised prototype type')).toBe(true);
    expect(errs.some((e) => e.area === "questions" && /add the help text/.test(e.message))).toBe(true);
    // Complete the question and its row: no errors remain.
    c = updateMainQuestion(c, q.id, { asks: "Does it meet the rules?" });
    for (const lv of [1, 2, 3]) c = setAdviceCell(c, q.id, lv, { advised: "M2", alternative: "M1", dataRule: "Example data only." });
    expect(errorsOf(c)).toEqual([]);
    expect(validateConfig(c).ok).toBe(true);
  });

  test("an alternative of none is stored as null, and equal to advised is an error", () => {
    let c = setAdviceCell(CONFIG, "value", 1, { alternative: "" as unknown as null });
    expect(c.advice.value!["1"]!.alternative).toBeNull();
    c = setAdviceCell(c, "value", 1, { alternative: "M1" });
    expect(errorsOf(c).map((e) => e.message)).toContain('Advice for "Value" at level 1: the alternative must differ from the advised type');
  });

  test("adding a criterion gives three empty levels that must be labelled", () => {
    let c = addCriterion(CONFIG, "Data residency");
    const cr = c.criteria.at(-1)!;
    expect(cr.id).toBe("dataResidency");
    expect(cr.levels.map((l) => l.level)).toEqual([1, 2, 3]);
    expect(errorsOf(c).length).toBe(4); // the question and three level labels
    c = updateCriterion(c, cr.id, { help: "Where is the data kept?" });
    ["In the country", "Shared region", "Anywhere"].forEach((label, i) => (c = updateCriterionLevel(c, cr.id, i + 1, { label })));
    c = updateCriterionLevel(c, cr.id, 2, { help: "Optional help text" });
    expect(errorsOf(c)).toEqual([]);
    expect(c.criteria.at(-1)!.levels[1]!.help).toBe("Optional help text");
    c = updateCriterionLevel(c, cr.id, 2, { help: " " });
    expect(c.criteria.at(-1)!.levels[1]!.help).toBeUndefined();
  });

  test("reorder and remove criteria and main questions; advice rows follow the questions", () => {
    let c = moveCriterion(CONFIG, "audience", 1);
    expect(c.criteria.map((x) => x.id).slice(0, 2)).toEqual(["customerData", "audience"]);
    c = moveCriterion(c, "customerData", -1); // already first: unchanged
    expect(c.criteria[0]!.id).toBe("customerData");
    c = removeCriterion(c, "money");
    expect(c.criteria.some((x) => x.id === "money")).toBe(false);
    c = moveMainQuestion(c, "integration", -1);
    expect(c.mainQuestions.map((q) => q.id)).toEqual(["value", "usability", "workflow", "integration", "feasibility"]);
    expect(Object.keys(c.advice)).toEqual(["value", "usability", "workflow", "integration", "feasibility"]);
    c = removeMainQuestion(c, "value");
    expect(c.advice.value).toBeUndefined();
    expect(c.prototypeTypes.find((t) => t.id === "M1")!.bestFor).toBeUndefined();
    expect(validateConfig(c).errors).toEqual([]);
  });

  test("tier requirements and metadata can be edited; empty text is an error", () => {
    let c = updateTier(CONFIG, 3, { requires: "" });
    expect(errorsOf(c).map((e) => e.message)).toContain("Tier 3: say what this tier requires");
    c = updateMetadata(updateTier(CONFIG, 3, { requires: "Board review." }), { version: "1.0" });
    expect(errorsOf(c).some((e) => e.path === "metadata.version")).toBe(true);
  });

  test("warnings do not block: unchanged version and repeated names", () => {
    let c = updateTier(CONFIG, 1, { requires: "Owner self-check only." });
    let w = lintConfig(c, CONFIG).filter((i) => i.severity === "warning");
    expect(w.map((i) => i.path)).toEqual(["metadata.version"]);
    c = updateMetadata(c, { version: "1.0.0" });
    c = updateCriterion(c, "money", { label: "Who uses it" });
    w = lintConfig(c, CONFIG).filter((i) => i.severity === "warning");
    expect(w.map((i) => i.message)).toEqual(['Two criteria are both called "Who uses it". Staff may not tell them apart.']);
    expect(errorsOf(c)).toEqual([]);
  });

  test("duplicate ids in an imported file are errors", () => {
    const c = structuredClone(CONFIG);
    c.mainQuestions[1]!.id = "value";
    expect(errorsOf(c).some((e) => /the id "value" is used twice/.test(e.message))).toBe(true);
  });

  test("makeId gives unique ids that start with a letter", () => {
    expect(makeId("2nd review", [], "criterion")).toBe("criterion2ndReview");
    expect(makeId("Money", ["money"], "criterion")).toBe("money2");
  });

  test("the downloaded framework.json round-trips to the same configuration", () => {
    const text = configToJson(CONFIG);
    expect(text.endsWith("\n")).toBe(true);
    expect(JSON.parse(text)).toEqual(CONFIG);
  });
});

describe("import", () => {
  test("invalid JSON and over-size files give a readable error", () => {
    expect(parseConfigText("{ not json").error).toMatch(/^The file is not valid JSON/);
    expect(parseConfigText(" ".repeat(1_000_001)).error).toBe("The file is larger than 1 MB.");
    expect(parseConfigText(JSON.stringify(CONFIG)).cfg).toEqual(CONFIG);
  });

  test("keys that could reach object prototypes are refused at any depth", () => {
    for (const key of ["__proto__", "constructor", "prototype"]) {
      const text = `{"criteria":[{"id":"a","${key}":{"polluted":true}}]}`;
      expect(parseConfigText(text).error).toBe(`The file is not valid JSON: the key "${key}" is not allowed`);
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("record builders", () => {
  const state = {
    appVersion: "0.5.0",
    now: "2026-12-22T08:00:00.000Z",
    initiative: { title: "  Staff leave-request form  ", description: "Made-up example.", kind: "Program" as const },
    answers: { audience: 1, customerData: 1, money: 1, sharing: 1, systems: 1 },
    mainQuestion: "workflow",
  };

  test("a record holds only the entries, the derived advice, the date and the framework name and version", () => {
    const { record } = buildRecord(CONFIG, state);
    expect(Object.keys(record)).toEqual(["recordType", "app", "framework", "createdAt", "initiative", "risk", "mainQuestion", "advice", "nextSteps"]);
    expect(record.framework).toEqual({ name: CONFIG.metadata.name, version: "0.3.1", status: "Under expert review. Not bank policy.", configSource: "built-in" });
    expect(record.initiative).toEqual({ title: "Staff leave-request form", description: "Made-up example.", kind: "Program" });
    expect(record.advice).toEqual({ advised: { id: "M3", name: "Low-code or no-code build" }, alternative: null, dataRule: CONFIG.advice.workflow!["1"]!.dataRule });
    expect(record.nextSteps.map((s) => s.id)).toEqual(["CP0", "CP1", "CP2", "CP3", "CP4", "CP5", "CP6"]);
    expect(record.nextSteps[0]).toEqual({ id: "CP0", gate: "Prototype request", applies: "yes", check: CONFIG.controlPoints[0]!.check, bspArea: "Customer data protection", bspReferences: ["Data Privacy Act of 2012 (Republic Act No. 10173)"] });
  });

  test("JSON and Markdown exports and file names", () => {
    const { record } = buildRecord(CONFIG, state);
    expect(JSON.parse(recordToJson(record))).toEqual(record);
    const md = recordToMarkdown(CONFIG, { ...record, initiative: { ...record.initiative, title: "A | B" } });
    expect(md).toMatch(/^# A \\\| B/);
    expect(md).toMatch(/- Advised type: Low-code or no-code build \(M3\)/);
    expect(md).toMatch(/- Allowed alternative: none/);
    expect(md).toMatch(/## Next steps at each approval step/);
    expect(recordFileName(record, "md")).toBe("gpfsb-record-staff-leave-request-form-2026-12-22.md");
    expect(recordFileName({ ...record, initiative: { ...record.initiative, title: "!!!" } }, "json")).toBe("gpfsb-record-initiative-2026-12-22.json");
  });
});

describe("framework status in records", () => {
  const state = {
    appVersion: "0.5.0",
    now: "2026-12-22T08:00:00.000Z",
    initiative: { title: "Example", description: "", kind: "" as const },
    answers: { audience: 1, customerData: 1, money: 1, sharing: 1, systems: 1 },
    mainQuestion: "value",
  };
  const markdown = (c: Framework) => recordToMarkdown(c, buildRecord(c, state).record);

  test("an edited status is shown in the Markdown and JSON records, and the old one is not", () => {
    const old = CONFIG.metadata.status;
    const c = updateMetadata(CONFIG, { status: "Approved for trial use in our bank." });
    const md = markdown(c);
    expect(md).toContain("> App v0.5.0 (draft). Framework content v0.3.1. Approved for trial use in our bank.");
    expect(md).not.toContain(old);
    expect(buildRecord(c, state).record.framework.status).toBe("Approved for trial use in our bank.");
  });

  // Files made with framework content 0.3.0 repeat the status as a disclaimer.
  test("a status repeated as a disclaimer follows the edit and is printed once", () => {
    const old = "Pre-release v0.3: under expert review. Not bank policy.";
    const file = structuredClone(CONFIG);
    file.metadata.status = old;
    file.disclaimers.unshift(old);
    expect(markdown(file).split(old).length - 1).toBe(1);
    // Typed one letter at a time, as on screen.
    let c = file;
    for (const status of ["O", "Ou", "Our own draft."]) c = updateMetadata(c, { status });
    const md = markdown(c);
    expect(md).not.toContain("Pre-release v0.3");
    expect(md.split("Our own draft.").length - 1).toBe(1);
    expect(c.disclaimers.length).toBe(file.disclaimers.length);
  });
});

describe("renaming ids of new items", () => {
  test("a new main question's id can follow its name, moving its advice row", async () => {
    const { renameMainQuestionId, renameCriterionId } = await import("@/engine");
    let c = addMainQuestion(CONFIG);
    expect(c.mainQuestions.at(-1)!.id).toBe("newMainQuestion");
    c = renameMainQuestionId(c, "newMainQuestion", "compliance");
    expect(c.mainQuestions.at(-1)!.id).toBe("compliance");
    expect(Object.keys(c.advice).at(-1)).toBe("compliance");
    expect(renameMainQuestionId(c, "compliance", "value")).toBe(c); // taken: unchanged
    const r = renameCriterionId(addCriterion(CONFIG), "newCriterion", "residency");
    expect(r.criteria.at(-1)!.id).toBe("residency");
  });
});
