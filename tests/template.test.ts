// SPDX-License-Identifier: Apache-2.0
// The Initiative Log template: the risk facts added in v0.5.0, and its copy of
// the advice table, which must match config/framework.json.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { defaultConfig } from "@/default-config";
import { zipTexts } from "../tools/scan-sensitive.mjs";

const parts = zipTexts(readFileSync(new URL("../templates/Initiative_Log_template.xlsx", import.meta.url)));
const lines = (sheet: number) =>
  parts
    .find((p) => p.name === `xl/worksheets/sheet${sheet}.xml`)!
    .text.split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const NEW_COLUMNS = [
  "Risk fact: audience (1 to 3)",
  "Risk fact: customer data (1 to 3)",
  "Risk fact: movement of money (1 to 3)",
  "Risk fact: third-party sharing (1 to 3)",
  "Risk fact: systems touched (1 to 3)",
  "Researcher's unit worked on it?",
];

describe("Initiative Log template", () => {
  test("the log and the column guide both have the six new columns, in order", () => {
    for (const sheet of [2, 3]) expect(lines(sheet).filter((l) => NEW_COLUMNS.includes(l))).toEqual(NEW_COLUMNS);
  });

  test("column M is flagged when it is not the highest of the five risk facts", () => {
    expect(lines(3)).toContain('AND($M3<>"",COUNT($AN3:$AR3)=5,$M3<>MAX($AN3:$AR3))');
  });

  test("the advice shown in the template matches the framework, for all 15 cells", () => {
    const list = lines(5);
    let cells = 0;
    for (const q of defaultConfig.mainQuestions) {
      for (const [level, cell] of Object.entries(defaultConfig.advice[q.id]!)) {
        const at = list.indexOf(`${q.label}|${level}`);
        expect(at, `${q.label}|${level}`).toBeGreaterThan(-1);
        expect(list[at + 1]).toBe(cell.advised);
        if (cell.alternative) expect(list[at + 2]).toBe(cell.alternative);
        cells++;
      }
    }
    expect(cells).toBe(15);
  });
});
