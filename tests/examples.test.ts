// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import { examples } from "../src/content/examples";
import { defaultConfig } from "../src/default-config";
import { computeTier, getAdvice, levelWord, tierReason, type Answers } from "../src/engine";

const all = (...l: (number | undefined)[]): Answers => Object.fromEntries(defaultConfig.criteria.map((c, i) => [c.id, l[i]]));

describe("made-up examples on the home page", () => {
  it.each([
    ["leave", 1, "M3"],
    ["calculator", 2, "M2"],
    ["bills", 3, "M5"],
  ])("%s gives tier %i and %s", (id, level, type) => {
    const ex = examples.find((e) => e.id === id)!;
    const r = computeTier(defaultConfig, ex.answers);
    expect(r.complete).toBe(true);
    expect(r.level).toBe(level);
    expect(getAdvice(defaultConfig, ex.mainQuestion, level)?.advised.id).toBe(type);
    expect(ex.description).toContain("Made-up example");
  });
});

describe("the sentence that explains the tier", () => {
  it.each([
    [all(), ""],
    [all(1, 1, 1, 1, 1), "This is Tier 1 because every answer is at level 1."],
    [all(1, 1, 3, 1, 1), "This is Tier 3 because Money reaches level 3."],
    [all(3, 2, 3, 1, 1), "This is Tier 3 because 2 answers reach level 3: Who uses it and Money."],
    [all(2), "This is Tier 2 so far because Who uses it reaches level 2."],
    [all(1, 1), "This is Tier 1 so far because 2 answers reach level 1: Who uses it and Customer data."],
  ])("%o", (answers, text) => expect(tierReason(defaultConfig, answers)).toBe(text));

  it("takes the level's word from its label, and copes with an edited label", () => {
    expect([1, 2, 3].map((l) => levelWord(defaultConfig, l))).toEqual(["low", "medium", "high"]);
    const edited = structuredClone(defaultConfig);
    edited.levels[0]!.label = "Minor";
    expect(levelWord(edited, 1)).toBe("Minor");
  });
});
