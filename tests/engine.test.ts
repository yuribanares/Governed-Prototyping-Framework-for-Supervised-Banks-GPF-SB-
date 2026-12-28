// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// Behaviour tests for the GPF-SB engine and the shipped configuration. The
// first 45 tests are the v0.3 test cases, ported one for one (two are adapted
// where v0.4 removed the feature they tested; see the comments). Run: npm test

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { defaultConfig } from "@/default-config";
import { buildRecord, computeTier, getAdvice, recordToMarkdown, validateConfig, type Answers, type Framework } from "@/engine";

const ROOT = new URL("..", import.meta.url);
const CONFIG = JSON.parse(readFileSync(new URL("config/framework.json", ROOT), "utf8")) as Framework;

/** A fresh deep copy of the config, for tests that break it on purpose. */
const copy = (): Framework => structuredClone(CONFIG);

/** Answers giving every criterion the same level, with overrides. */
function answers(base: number, overrides: Answers = {}): Answers {
  const a: Answers = {};
  CONFIG.criteria.forEach((c) => (a[c.id] = base));
  return { ...a, ...overrides };
}

// ---------------------------------------------------------------------------
// The shipped configuration
// ---------------------------------------------------------------------------

describe("shipped configuration", () => {
  test("the shipped config is valid", () => {
    const r = validateConfig(CONFIG);
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
    expect(CONFIG.metadata.version).toBe("0.3.1");
  });

  // v0.3 checked that a generated app/framework.config.js matched the JSON.
  // v0.4 bundles the JSON directly; the equivalent check is that the app's
  // built-in framework is exactly config/framework.json.
  test("the app's built-in framework is config/framework.json, unchanged", () => {
    expect(defaultConfig).toEqual(CONFIG);
  });

  test("default gates use the generic labels", () => {
    expect(CONFIG.gates.map((g) => g.label)).toEqual([
      "Prototype request",
      "First approval (business intake)",
      "Platform review",
      "Technology review",
      "Technical design review",
      "Build",
      "Test",
      "Systems, risk and controls review",
      "Product approval (projects only)",
      "Go-live",
    ]);
  });
});

// ---------------------------------------------------------------------------
// Tier rule: the tier is the HIGHEST level on any criterion
// ---------------------------------------------------------------------------

describe("tier rule", () => {
  test("all criteria at level 1 gives Tier 1", () => {
    const t = computeTier(CONFIG, answers(1));
    expect(t.level).toBe(1);
    expect(t.tier?.name).toBe("Tier 1");
    expect(t.complete).toBe(true);
    expect(t.setBy.length).toBe(CONFIG.criteria.length);
  });

  test("a single level 2 lifts the tier to Tier 2 and names its criterion", () => {
    const t = computeTier(CONFIG, answers(1, { systems: 2 }));
    expect(t.level).toBe(2);
    expect(t.tier?.name).toBe("Tier 2");
    expect(t.setBy).toEqual(["systems"]);
  });

  test("any level 3 gives Tier 3, whatever the others are", () => {
    for (const c of CONFIG.criteria) {
      const t = computeTier(CONFIG, answers(1, { [c.id]: 3 }));
      expect(t.level, c.id).toBe(3);
      expect(t.tier?.name).toBe("Tier 3");
      expect(t.setBy).toEqual([c.id]);
    }
  });

  test("equals the maximum over every combination of levels", () => {
    const ids = CONFIG.criteria.map((c) => c.id);
    for (let n = 0; n < 3 ** ids.length; n++) {
      const a: Record<string, number> = {};
      let rest = n;
      ids.forEach((id) => {
        a[id] = (rest % 3) + 1;
        rest = Math.floor(rest / 3);
      });
      expect(computeTier(CONFIG, a).level).toBe(Math.max(...Object.values(a)));
    }
  });

  test("missing or out-of-range answers are reported, not guessed", () => {
    const t = computeTier(CONFIG, { audience: 2, money: 7 });
    expect(t.complete).toBe(false);
    expect(t.level).toBe(2);
    expect(t.missing).toContain("money");
    expect(t.missing.length).toBe(CONFIG.criteria.length - 1);
  });
});

// ---------------------------------------------------------------------------
// Advice table: every cell, against the Expert Review Pack v0.3 (table 5)
// ---------------------------------------------------------------------------

// [advised, alternative] for each main question at levels 1, 2 and 3.
const EXPECTED: Record<string, [string, string | null][]> = {
  value: [["M1", "M2"], ["M1", "M2"], ["M1", "M2"]],
  usability: [["M2", "M3"], ["M2", "M3"], ["M2", null]],
  workflow: [["M3", null], ["M3", null], ["M2", "M3"]],
  feasibility: [["M4", "M3"], ["M4", null], ["M4", null]],
  integration: [["M5", null], ["M5", null], ["M5", "M4"]],
};

describe("advice table", () => {
  for (const [q, row] of Object.entries(EXPECTED)) {
    row.forEach(([advised, alternative], i) => {
      const level = i + 1;
      test(`cell ${q} at level ${level} is ${advised}${alternative ? " or " + alternative : ""}`, () => {
        const cell = CONFIG.advice[q]![String(level)]!;
        expect(cell.advised).toBe(advised);
        expect(cell.alternative).toBe(alternative);
        const a = getAdvice(CONFIG, q, level)!;
        expect(a.advised.id).toBe(advised);
        expect(a.alternative ? a.alternative.id : null).toBe(alternative);
        expect(a.dataRule).toBe(cell.dataRule);
      });
    });
  }

  test("data conditions from table 5 are kept", () => {
    expect(CONFIG.advice.workflow!["2"]!.dataRule).toMatch(/masked data only/i);
    expect(CONFIG.advice.workflow!["3"]!.dataRule).toMatch(/made-up data on a separate setup/i);
  });
});

// ---------------------------------------------------------------------------
// Three made-up examples, end to end
// ---------------------------------------------------------------------------

function runExample(levels: Answers, question: string) {
  return buildRecord(CONFIG, {
    appVersion: "0.5.0",
    now: "2026-12-22T00:00:00.000Z",
    initiative: { title: "Example", description: "", kind: "Project" },
    answers: levels,
    mainQuestion: question,
  });
}

describe("examples", () => {
  test("staff leave-request form (level 1, workflow) gives a low-code build", () => {
    const { record, problems } = runExample(answers(1), "workflow");
    expect(problems).toEqual([]);
    expect(record.risk.level).toBe(1);
    expect(record.risk.tier).toBe("Tier 1");
    expect(record.advice?.advised?.id).toBe("M3");
    expect(record.advice?.alternative).toBeNull();
    expect(record.risk.tierRequires).toMatch(/self-check/);
  });

  test("live exchange rates shown in the app (level 2, integration) gives a connection test", () => {
    const { record, problems } = runExample(answers(1, { audience: 2, sharing: 2, systems: 2 }), "integration");
    expect(problems).toEqual([]);
    expect(record.risk.level).toBe(2);
    expect(record.risk.setBy).toEqual(["Who uses it", "Sharing data with outside parties", "Number of systems involved"]);
    expect(record.advice?.advised?.id).toBe("M5");
    expect(record.advice?.alternative).toBeNull();
  });

  test("savings goal that moves money automatically (level 3, value) gives a sketch or mock-up", () => {
    const { record, problems } = runExample(answers(1, { audience: 3, customerData: 2, money: 3, systems: 2 }), "value");
    expect(problems).toEqual([]);
    expect(record.risk.level).toBe(3);
    expect(record.risk.tier).toBe("Tier 3");
    expect(record.advice?.advised?.id).toBe("M1");
    expect(record.advice?.alternative?.id).toBe("M2");
    expect(record.risk.tierRequires).toBe("Committee review at the existing first approval (business intake), before the production build starts.");
  });

  // v0.3 tested the prototype-choice form (an "other" type needs a reason).
  // v0.4 has no forms on the result (spec: read-only next steps), so the
  // equivalent is: missing inputs block the record, and the Markdown export
  // carries the record and the control points with their BSP areas.
  test("record: missing inputs are reported; Markdown export carries the record", () => {
    const empty = buildRecord(CONFIG, { appVersion: "0.5.0", initiative: { title: " ", description: "", kind: "" }, answers: {}, mainQuestion: null });
    expect(empty.problems).toEqual([
      "Give the initiative a short title (step 1).",
      "Answer all 5 risk questions (step 2).",
      "Choose the main question (step 3).",
    ]);
    const { record, problems } = runExample(answers(1), "value");
    expect(problems).toEqual([]);
    const md = recordToMarkdown(CONFIG, record);
    expect(md).toMatch(/^# Example/);
    expect(md).toMatch(/CP5: Systems, risk and controls review/);
    expect(md).toMatch(/BSP Circular No\. 1203 \(2024\)/);
    // The record names both the program and the framework content version.
    expect(record.app).toEqual({ name: "GPF-SB", version: "0.5.0" });
    expect(record.framework.version).toBe("0.3.1");
    expect(md).toContain("> App v0.5.0 (draft). Framework content v0.3.1. Under expert review. Not bank policy.");
    expect(md).toContain("- Program: GPF-SB app 0.5.0");
    expect(md).not.toContain("Pre-release v0.3");
  });
});

// ---------------------------------------------------------------------------
// Invalid configurations are rejected with clear messages
// ---------------------------------------------------------------------------

type Breaker = (c: Framework & Record<string, unknown>) => unknown;
/* eslint-disable @typescript-eslint/no-explicit-any */
const INVALID: [string, Breaker, RegExp][] = [
  ["not an object", () => [], /must be a JSON object/],
  ["missing metadata", (c) => void delete (c as any).metadata, /^metadata: is required/],
  ["version not semantic", (c) => void (c.metadata.version = "v1"), /metadata\.version: must be a semantic version/],
  ["missing advice cell", (c) => void delete c.advice.workflow!["2"], /advice\.workflow\.2: is missing/],
  ["unknown advised type", (c) => void (c.advice.value!["1"]!.advised = "M9"), /advice\.value\.1\.advised/],
  ["alternative equal to advised", (c) => void (c.advice.value!["1"]!.alternative = "M1"), /must differ from the advised type/],
  ["control point at an unknown gate", (c) => void (c.controlPoints[2]!.gate = "nowhere"), /controlPoints\[2\]\.gate/],
  ["duplicate prototype type id", (c) => void (c.prototypeTypes[1]!.id = "M1"), /duplicate id "M1"/],
  ["criterion missing a level", (c) => void c.criteria[0]!.levels.pop(), /criteria\[0\]\.levels: must describe level 3/],
  ["levels not consecutive", (c) => void (c.levels[2]!.value = 4), /levels\[2\]\.value: must be 3/],
  ["tier rule other than max", (c) => void ((c.tierRule as any).method = "average"), /tierRule\.method/],
  ["no prototype-choice control point", (c) => void (c.controlPoints[0]!.recordedIn = "checklist"), /exactly one control point/],
  ["select field without options", (c) => void delete c.controlPoints[3]!.fields[0]!.options, /needs at least two text options/],
  ["advice row for an unknown question", (c) => void (c.advice.extra = {}), /advice\.extra: is not a main question id/],
  ["control point field id clashes with a step record field", (c) => void (c.controlPoints[1]!.fields[0]!.id = "decision"), /already a step record field/],
  ["unknown top-level key", (c) => void (c.gate = []), /^gate: is not a known setting/],
];

describe("invalid configurations", () => {
  for (const [name, breakIt, expected] of INVALID) {
    test(`rejected: ${name}`, () => {
      let c: unknown = copy();
      const replaced = breakIt(c as Framework & Record<string, unknown>);
      if (replaced !== undefined) c = replaced;
      const r = validateConfig(c);
      expect(r.ok).toBe(false);
      expect(r.errors.some((e) => expected.test(e)), `expected ${expected} in:\n${r.errors.join("\n")}`).toBe(true);
    });
  }

  test("a bank may set its own levels and main questions (four levels, a new question)", () => {
    const c = copy();
    c.levels.push({ value: 4, label: "Level 4 (critical)" });
    c.criteria.forEach((cr) => cr.levels.push({ level: 4, label: "Critical case" }));
    c.tiers.push({ level: 4, name: "Tier 4", when: "Any level 4.", requires: "Board-level review." });
    c.mainQuestions.push({ id: "compliance", label: "Compliance", asks: "Does it meet the rules?" });
    c.advice.compliance = {};
    [1, 2, 3, 4].forEach((v) => {
      c.advice.compliance![String(v)] = { advised: "M2", alternative: null, dataRule: "Example data only." };
      Object.keys(c.advice).forEach((q) => {
        if (!c.advice[q]![String(v)]) c.advice[q]![String(v)] = { advised: "M1", alternative: null, dataRule: "None." };
      });
    });
    expect(validateConfig(c).errors).toEqual([]);
    expect(computeTier(c, { audience: 4, customerData: 1, money: 1, sharing: 1, systems: 1 }).tier?.name).toBe("Tier 4");
  });

  test("CP1 records the first-approval decision as go ahead, on hold or stop", () => {
    const f = CONFIG.controlPoints.find((cp) => cp.id === "CP1")!.fields.find((x) => x.id === "firstDecision")!;
    expect(f.options).toEqual(["Go ahead", "On hold", "Stop"]);
  });
});
