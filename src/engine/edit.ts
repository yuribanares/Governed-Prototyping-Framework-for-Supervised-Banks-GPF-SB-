// SPDX-License-Identifier: Apache-2.0
// Pure edits for the Developer User screen. Each returns a new configuration
// and leaves the input untouched. Prototype types and gates are not edited
// here (they are changed in the JSON file only).

import type { AdviceCell, Criterion, Framework, MainQuestion, Metadata, Tier } from "./types";

const clone = (cfg: Framework): Framework => structuredClone(cfg);

/** A unique id made from a label, for example "Data residency" gives "dataResidency". */
export function makeId(label: string, taken: string[], fallback: string): string {
  const words = label
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let base = words.map((w, i) => (i === 0 ? w.toLowerCase() : w[0]!.toUpperCase() + w.slice(1).toLowerCase())).join("");
  if (!/^[A-Za-z]/.test(base)) base = fallback + base;
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = base + n;
  return id;
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const out = list.slice();
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item as T);
  return out;
}

const emptyCell = (): AdviceCell => ({ advised: "", alternative: null, dataRule: "" });

// Criteria -------------------------------------------------------------------

export function addCriterion(cfg: Framework, label = "New criterion"): Framework {
  const next = clone(cfg);
  const id = makeId(label, next.criteria.map((c) => c.id), "criterion");
  next.criteria.push({ id, label, help: "", levels: next.levels.map((l) => ({ level: l.value, label: "" })) });
  return next;
}

export function removeCriterion(cfg: Framework, id: string): Framework {
  const next = clone(cfg);
  next.criteria = next.criteria.filter((c) => c.id !== id);
  return next;
}

export function moveCriterion(cfg: Framework, id: string, by: -1 | 1): Framework {
  const next = clone(cfg);
  const i = next.criteria.findIndex((c) => c.id === id);
  next.criteria = move(next.criteria, i, i + by);
  return next;
}

export function updateCriterion(cfg: Framework, id: string, patch: Partial<Pick<Criterion, "label" | "help">>): Framework {
  const next = clone(cfg);
  const c = next.criteria.find((x) => x.id === id);
  if (c) Object.assign(c, patch);
  return next;
}

export function updateCriterionLevel(cfg: Framework, id: string, level: number, patch: { label?: string; help?: string }): Framework {
  const next = clone(cfg);
  const l = next.criteria.find((x) => x.id === id)?.levels.find((x) => x.level === level);
  if (l) {
    if (patch.label !== undefined) l.label = patch.label;
    if (patch.help !== undefined) {
      if (patch.help.trim()) l.help = patch.help;
      else delete l.help;
    }
  }
  return next;
}

// Main questions ---------------------------------------------------------------

/** Adds a question and an empty advice row, which stays flagged until completed. */
export function addMainQuestion(cfg: Framework, label = "New main question"): Framework {
  const next = clone(cfg);
  const id = makeId(label, next.mainQuestions.map((q) => q.id), "question");
  next.mainQuestions.push({ id, label, asks: "" });
  next.advice[id] = Object.fromEntries(next.levels.map((l) => [String(l.value), emptyCell()]));
  return next;
}

/** Removes a question, its advice row, and any "best for" link to it from a prototype type. */
export function removeMainQuestion(cfg: Framework, id: string): Framework {
  const next = clone(cfg);
  next.mainQuestions = next.mainQuestions.filter((q) => q.id !== id);
  delete next.advice[id];
  for (const t of next.prototypeTypes) if (t.bestFor === id) delete t.bestFor;
  return next;
}

export function moveMainQuestion(cfg: Framework, id: string, by: -1 | 1): Framework {
  const next = clone(cfg);
  const i = next.mainQuestions.findIndex((q) => q.id === id);
  next.mainQuestions = move(next.mainQuestions, i, i + by);
  // Keep the advice rows in the same order as the questions.
  next.advice = Object.fromEntries(next.mainQuestions.filter((q) => next.advice[q.id]).map((q) => [q.id, next.advice[q.id]!]));
  return next;
}

export function updateMainQuestion(cfg: Framework, id: string, patch: Partial<Pick<MainQuestion, "label" | "asks" | "example">>): Framework {
  const next = clone(cfg);
  const q = next.mainQuestions.find((x) => x.id === id);
  if (q) {
    Object.assign(q, patch);
    if (patch.example !== undefined && !patch.example.trim()) delete q.example;
  }
  return next;
}

/**
 * Give a criterion a new id. Nothing else refers to criterion ids, so only the
 * criterion changes. Ignored if the new id is taken or not a valid id.
 */
export function renameCriterionId(cfg: Framework, from: string, to: string): Framework {
  if (from === to || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(to) || cfg.criteria.some((c) => c.id === to)) return cfg;
  const next = clone(cfg);
  const c = next.criteria.find((x) => x.id === from);
  if (c) c.id = to;
  return next;
}

/** Give a main question a new id, moving its advice row and any "best for" link with it. */
export function renameMainQuestionId(cfg: Framework, from: string, to: string): Framework {
  if (from === to || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(to) || cfg.mainQuestions.some((q) => q.id === to)) return cfg;
  const next = clone(cfg);
  const q = next.mainQuestions.find((x) => x.id === from);
  if (!q) return cfg;
  q.id = to;
  next.advice = Object.fromEntries(Object.entries(next.advice).map(([k, v]) => [k === from ? to : k, v]));
  for (const t of next.prototypeTypes) if (t.bestFor === from) t.bestFor = to;
  return next;
}

// Advice table -----------------------------------------------------------------

export function setAdviceCell(cfg: Framework, questionId: string, level: number, patch: Partial<AdviceCell>): Framework {
  const next = clone(cfg);
  const row = (next.advice[questionId] ??= {});
  const cell = (row[String(level)] ??= emptyCell());
  Object.assign(cell, patch);
  if (cell.alternative === "") cell.alternative = null;
  return next;
}

// Tiers and metadata -------------------------------------------------------------

export function updateTier(cfg: Framework, level: number, patch: Partial<Pick<Tier, "when" | "requires">>): Framework {
  const next = clone(cfg);
  const t = next.tiers.find((x) => x.level === level);
  if (t) Object.assign(t, patch);
  return next;
}

export function updateMetadata(cfg: Framework, patch: Partial<Pick<Metadata, "name" | "shortName" | "version" | "status">>): Framework {
  const next = clone(cfg);
  // Files made with framework content 0.3.0 repeat the status as a disclaimer;
  // keep the two the same, so records never show an old status.
  if (patch.status !== undefined) {
    const { status } = patch;
    next.disclaimers = next.disclaimers.map((d) => (d.trim() === cfg.metadata.status.trim() ? status : d));
  }
  Object.assign(next.metadata, patch);
  return next;
}

/** The downloadable framework.json text (2-space indent and a final newline, as in the repository). */
export function configToJson(cfg: Framework): string {
  return JSON.stringify(cfg, null, 2) + "\n";
}
