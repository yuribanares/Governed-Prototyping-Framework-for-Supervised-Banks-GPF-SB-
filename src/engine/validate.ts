// SPDX-License-Identifier: Apache-2.0
// Validation of a framework configuration. A hand-written check of every rule
// in config/framework.schema.json, plus the cross-references a JSON Schema
// cannot express (for example, that every advice cell names a known prototype
// type). Messages are written for a person editing the file, with a JSON path.
// Ported from the v0.3 engine; the messages are unchanged.

import type { Framework } from "./types";

export const FIELD_TYPES = ["text", "textarea", "date", "select", "yesno", "prototypeType"] as const;
export const TOP_LEVEL_KEYS = [
  "$schema",
  "metadata",
  "principles",
  "gates",
  "levels",
  "criteria",
  "tierRule",
  "tiers",
  "mainQuestions",
  "prototypeTypes",
  "advice",
  "adviceNotes",
  "controlPoints",
  "stepRecordFields",
  "bspNote",
  "disclaimers",
] as const;
export const MAX_CONFIG_BYTES = 1_000_000;

const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const ID = /^[A-Za-z][A-Za-z0-9_-]*$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => v !== null && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const byId = (list: unknown, id: unknown): Obj | undefined =>
  Array.isArray(list) ? (list.find((x) => isObj(x) && x.id === id) as Obj | undefined) : undefined;

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

export function validateConfig(cfg: unknown): ValidationResult {
  const errors: string[] = [];
  const err = (path: string, msg: string) => {
    errors.push(path + ": " + msg);
  };

  if (!isObj(cfg)) {
    return { ok: false, errors: ["(root): the configuration must be a JSON object"] };
  }

  // Checks that an array exists, is non-empty, and has unique ids.
  function idList(path: string, list: unknown, minItems = 1): list is Obj[] {
    if (!Array.isArray(list) || list.length < minItems) {
      err(path, "must be a list with at least " + minItems + " item(s)");
      return false;
    }
    const seen = new Set<string>();
    list.forEach((item, i) => {
      if (!isObj(item)) return err(path + "[" + i + "]", "must be an object");
      if (!isStr(item.id) || !ID.test(item.id)) {
        err(path + "[" + i + "].id", 'must be a short id of letters, digits, "-" or "_", starting with a letter');
      } else if (seen.has(item.id)) {
        err(path + "[" + i + "].id", 'duplicate id "' + item.id + '"');
      } else {
        seen.add(item.id);
      }
    });
    return true;
  }

  function strings(path: string, obj: Obj, keys: string[]) {
    keys.forEach((k) => {
      if (!isStr(obj[k])) err(path + "." + k, "must be a non-empty text");
    });
  }

  function fieldList(path: string, list: unknown) {
    if (!idList(path, list, 1)) return;
    list.forEach((f, i) => {
      if (!isObj(f)) return;
      const p = path + "[" + i + "]";
      strings(p, f, ["label"]);
      if (!(FIELD_TYPES as readonly unknown[]).includes(f.type)) {
        err(p + ".type", "must be one of: " + FIELD_TYPES.join(", "));
      }
      if (f.type === "select" && (!Array.isArray(f.options) || f.options.length < 2 || !f.options.every(isStr))) {
        err(p + ".options", 'a "select" field needs at least two text options');
      }
    });
  }

  // Unknown top-level keys (often a typo, such as "gate" for "gates").
  Object.keys(cfg).forEach((k) => {
    if (!(TOP_LEVEL_KEYS as readonly string[]).includes(k)) {
      err(k, "is not a known setting (allowed: " + TOP_LEVEL_KEYS.slice(1).join(", ") + ")");
    }
  });

  // Metadata
  const meta = cfg.metadata;
  if (!isObj(meta)) {
    err("metadata", "is required and must be an object");
  } else {
    strings("metadata", meta, ["name", "shortName", "version", "status"]);
    if (isStr(meta.version) && !SEMVER.test(meta.version)) {
      err("metadata.version", "must be a semantic version such as 0.3.0");
    }
  }

  // Principles (optional, but well formed if present)
  if (cfg.principles !== undefined && idList("principles", cfg.principles, 1)) {
    (cfg.principles as unknown[]).forEach((p, i) => isObj(p) && strings("principles[" + i + "]", p, ["title", "text"]));
  }

  // Gates
  if (idList("gates", cfg.gates, 1)) {
    (cfg.gates as unknown[]).forEach((g, i) => isObj(g) && strings("gates[" + i + "]", g, ["label"]));
  }

  // Levels: consecutive whole numbers starting at 1
  let levelValues: number[] = [];
  if (!Array.isArray(cfg.levels) || cfg.levels.length < 2) {
    err("levels", "must be a list of at least two levels");
  } else {
    cfg.levels.forEach((l, i) => {
      if (!isObj(l)) return err("levels[" + i + "]", "must be an object");
      if (l.value !== i + 1) err("levels[" + i + "].value", "must be " + (i + 1) + " (levels run 1, 2, 3 and so on)");
      strings("levels[" + i + "]", l, ["label"]);
    });
    levelValues = cfg.levels.map((_, i) => i + 1);
  }

  // Criteria: each must label every level exactly once
  if (idList("criteria", cfg.criteria, 1)) {
    (cfg.criteria as unknown[]).forEach((c, i) => {
      if (!isObj(c)) return;
      const p = "criteria[" + i + "]";
      strings(p, c, ["label", "help"]);
      if (!Array.isArray(c.levels)) return err(p + ".levels", "must be a list");
      const got = c.levels.map((l: unknown) => (isObj(l) ? l.level : undefined));
      levelValues.forEach((v) => {
        if (got.filter((x: unknown) => x === v).length !== 1) err(p + ".levels", "must describe level " + v + " exactly once");
      });
      c.levels.forEach((l: unknown, j: number) => {
        if (!isObj(l)) return err(p + ".levels[" + j + "]", "must be an object");
        if (!levelValues.includes(l.level as number)) err(p + ".levels[" + j + "].level", "is not a defined level");
        strings(p + ".levels[" + j + "]", l, ["label"]);
      });
    });
  }

  // Tier rule and tiers
  const rule = cfg.tierRule;
  if (!isObj(rule)) {
    err("tierRule", "is required and must be an object");
  } else {
    if (rule.method !== "max") err("tierRule.method", 'must be "max" (the tier is the highest level on any criterion)');
    strings("tierRule", rule, ["text", "judgeAs"]);
  }
  if (!Array.isArray(cfg.tiers)) {
    err("tiers", "must be a list with one tier for each level");
  } else {
    const tiers = cfg.tiers;
    levelValues.forEach((v) => {
      if (tiers.filter((x) => isObj(x) && x.level === v).length !== 1) err("tiers", "must have exactly one tier for level " + v);
    });
    tiers.forEach((t, i) => isObj(t) && strings("tiers[" + i + "]", t, ["name", "when", "requires"]));
  }

  // Main questions and prototype types
  if (idList("mainQuestions", cfg.mainQuestions, 1)) {
    (cfg.mainQuestions as unknown[]).forEach((q, i) => isObj(q) && strings("mainQuestions[" + i + "]", q, ["label", "asks"]));
  }
  if (idList("prototypeTypes", cfg.prototypeTypes, 1)) {
    (cfg.prototypeTypes as unknown[]).forEach((t, i) => {
      if (!isObj(t)) return;
      const p = "prototypeTypes[" + i + "]";
      strings(p, t, ["name", "shortName", "whatItIs", "bestForText", "dataRule"]);
      if (t.bestFor !== undefined && !byId(cfg.mainQuestions, t.bestFor)) {
        err(p + ".bestFor", "must be the id of a main question");
      }
    });
  }

  // Advice matrix: one cell for every main question and level
  const advice = cfg.advice;
  if (!isObj(advice)) {
    err("advice", "is required and must be an object keyed by main question id");
  } else if (Array.isArray(cfg.mainQuestions)) {
    const qIds = cfg.mainQuestions.filter(isObj).map((q) => q.id);
    Object.keys(advice).forEach((k) => {
      if (!qIds.includes(k)) err("advice." + k, "is not a main question id");
    });
    qIds.forEach((q) => {
      const row = advice[String(q)];
      if (!isObj(row)) return err("advice." + String(q), "is missing (each main question needs a row)");
      Object.keys(row).forEach((lv) => {
        if (!levelValues.includes(Number(lv))) err("advice." + String(q) + "." + lv, "is not a defined level");
      });
      levelValues.forEach((v) => {
        const p = "advice." + String(q) + "." + v;
        const cell = row[String(v)];
        if (!isObj(cell)) return err(p, "is missing (each level needs a cell)");
        if (!byId(cfg.prototypeTypes, cell.advised)) err(p + ".advised", "must be the id of a prototype type");
        if (cell.alternative !== null && cell.alternative !== undefined) {
          if (!byId(cfg.prototypeTypes, cell.alternative)) err(p + ".alternative", "must be a prototype type id or null");
          else if (cell.alternative === cell.advised) err(p + ".alternative", "must differ from the advised type");
        }
        if (!isStr(cell.dataRule)) err(p + ".dataRule", "must be a non-empty text");
      });
    });
  }

  // Control points
  if (idList("controlPoints", cfg.controlPoints, 1)) {
    let choiceCount = 0;
    (cfg.controlPoints as unknown[]).forEach((cp, i) => {
      if (!isObj(cp)) return;
      const p = "controlPoints[" + i + "]";
      strings(p, cp, ["check"]);
      if (!byId(cfg.gates, cp.gate)) err(p + ".gate", "must be the id of a gate");
      if (cp.recordedIn === "choice") choiceCount += 1;
      else if (cp.recordedIn !== "checklist") err(p + ".recordedIn", 'must be "choice" or "checklist"');
      const bsp = cp.bsp;
      if (!isObj(bsp)) {
        err(p + ".bsp", "is required (the regulatory area this point supports)");
      } else {
        strings(p + ".bsp", bsp, ["area", "why"]);
        if (!Array.isArray(bsp.references) || !bsp.references.every(isStr)) {
          err(p + ".bsp.references", "must be a list of texts (it may be empty)");
        }
      }
      fieldList(p + ".fields", cp.fields);
      // A point's own field ids must not repeat the step record's ids (they share one form).
      if (Array.isArray(cp.fields) && Array.isArray(cfg.stepRecordFields)) {
        const common = cfg.stepRecordFields.filter(isObj).map((f) => f.id);
        cp.fields.filter(isObj).forEach((f: Obj, j: number) => {
          if (common.includes(f.id)) err(p + ".fields[" + j + "].id", '"' + String(f.id) + '" is already a step record field; use another id');
        });
      }
    });
    if (choiceCount !== 1) {
      err("controlPoints", 'exactly one control point must have recordedIn "choice" (the prototype choice)');
    }
  }

  // Step record fields and disclaimers
  fieldList("stepRecordFields", cfg.stepRecordFields);
  if (!Array.isArray(cfg.disclaimers) || cfg.disclaimers.length < 1 || !cfg.disclaimers.every(isStr)) {
    err("disclaimers", "must be a list of at least one text");
  }

  return { ok: errors.length === 0, errors };
}

/** Parse the text of a framework.json file. Returns the config or a readable error. */
export function parseConfigText(text: string): { cfg: unknown; error?: undefined } | { cfg?: undefined; error: string } {
  if (new TextEncoder().encode(text).length > MAX_CONFIG_BYTES) return { error: "The file is larger than 1 MB." };
  try {
    // Keys that could reach object prototypes are refused at any depth.
    const cfg = JSON.parse(text, (k, v: unknown) => {
      if (k === "__proto__" || k === "constructor" || k === "prototype") throw new Error(`the key "${k}" is not allowed`);
      return v;
    }) as unknown;
    return { cfg };
  } catch (e) {
    return { error: "The file is not valid JSON: " + (e instanceof Error ? e.message : String(e)) };
  }
}

// ---------------------------------------------------------------------------
// Issues for the Developer User screen: every validation error, plus warnings
// that do not block export (for example, a version number left unchanged).
// ---------------------------------------------------------------------------

export type IssueArea = "criteria" | "questions" | "advice" | "tiers" | "other";

export interface Issue {
  severity: "error" | "warning";
  area: IssueArea;
  path: string;
  message: string;
}

function areaOf(path: string): IssueArea {
  if (path.startsWith("criteria") || path.startsWith("levels")) return "criteria";
  if (path.startsWith("mainQuestions")) return "questions";
  if (path.startsWith("advice")) return "advice";
  if (path.startsWith("tiers") || path.startsWith("tierRule")) return "tiers";
  return "other";
}

/** Replace JSON paths with the names a person sees on screen, where possible. */
function describePath(cfg: Partial<Framework>, path: string): string {
  const crit = /^criteria\[(\d+)\](?:\.levels\[(\d+)\])?/.exec(path);
  if (crit) {
    const c = cfg.criteria?.[Number(crit[1])];
    const name = c?.label?.trim() ? `Criterion "${c.label}"` : `Criterion ${Number(crit[1]) + 1}`;
    return crit[2] !== undefined ? `${name}, level ${Number(crit[2]) + 1}` : name;
  }
  const q = /^mainQuestions\[(\d+)\]/.exec(path);
  if (q) {
    const mq = cfg.mainQuestions?.[Number(q[1])];
    return mq?.label?.trim() ? `Main question "${mq.label}"` : `Main question ${Number(q[1]) + 1}`;
  }
  const a = /^advice\.([^.]+)(?:\.(\d+))?/.exec(path);
  if (a) {
    const mq = cfg.mainQuestions?.find((x) => x.id === a[1]);
    const name = mq?.label?.trim() ? `"${mq.label}"` : `"${a[1]}"`;
    return a[2] ? `Advice for ${name} at level ${a[2]}` : `Advice row ${name}`;
  }
  const t = /^tiers\[(\d+)\]/.exec(path);
  if (t) return `Tier ${Number(t[1]) + 1}`;
  return path;
}

const FRIENDLY: [RegExp, string][] = [
  [/\.advised: must be the id of a prototype type$/, "choose the advised prototype type"],
  [/\.dataRule: must be a non-empty text$/, "write the data rule"],
  [/\.label: must be a non-empty text$/, "add a label"],
  [/\.help: must be a non-empty text$/, "add the question or help text"],
  [/\.asks: must be a non-empty text$/, "add the help text (what it asks)"],
  [/\.requires: must be a non-empty text$/, "say what this tier requires"],
  [/\.when: must be a non-empty text$/, "say when this tier applies"],
  [/\.id: duplicate id "([^"]+)"$/, 'the id "$1" is used twice; ids must be unique'],
  [/\.id: must be a short id.*$/, 'the id must start with a letter and use only letters, digits, "-" or "_"'],
  [/\.alternative: must differ from the advised type$/, "the alternative must differ from the advised type"],
  [/: is missing \(each level needs a cell\)$/, "this cell is empty"],
  [/: is missing \(each main question needs a row\)$/, "this main question has no advice row"],
];

function friendly(error: string): string {
  for (const [re, text] of FRIENDLY) {
    const m = re.exec(error);
    if (m) return text.replace("$1", m[1] ?? "");
  }
  return error.slice(error.indexOf(": ") + 2);
}

export function lintConfig(cfg: Framework, defaults?: Framework): Issue[] {
  const issues: Issue[] = validateConfig(cfg).errors.map((e) => {
    const path = e.slice(0, e.indexOf(": "));
    return { severity: "error" as const, area: areaOf(path), path, message: `${describePath(cfg, path)}: ${friendly(e)}` };
  });
  const warn = (area: IssueArea, path: string, message: string) => issues.push({ severity: "warning", area, path, message });

  // Two criteria or two main questions with the same visible name.
  const dupes = (labels: string[]) => labels.filter((l, i) => l.trim() && labels.findIndex((x) => x.trim().toLowerCase() === l.trim().toLowerCase()) !== i);
  for (const l of new Set(dupes((cfg.criteria ?? []).map((c) => c.label ?? "")))) {
    warn("criteria", "criteria", `Two criteria are both called "${l}". Staff may not tell them apart.`);
  }
  for (const l of new Set(dupes((cfg.mainQuestions ?? []).map((q) => q.label ?? "")))) {
    warn("questions", "mainQuestions", `Two main questions are both called "${l}".`);
  }
  // Level labels repeated within one criterion.
  (cfg.criteria ?? []).forEach((c, i) => {
    if (dupes((c.levels ?? []).map((l) => l.label ?? "")).length) {
      warn("criteria", `criteria[${i}]`, `${describePath(cfg, `criteria[${i}]`)}: two levels have the same label.`);
    }
  });
  // A version number left unchanged after edits.
  if (defaults && cfg.metadata?.version === defaults.metadata.version && JSON.stringify(cfg) !== JSON.stringify(defaults)) {
    warn("other", "metadata.version", `The version is still ${defaults.metadata.version}. Give your edited framework its own version number (Preview and export).`);
  }
  return issues;
}
