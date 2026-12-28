// SPDX-License-Identifier: Apache-2.0
// Initiative records. A record holds only what the user entered, the advice
// derived from the framework, the date, and the framework name and version.

import { getAdvice, nextSteps } from "./advice";
import { computeTier } from "./tier";
import type { Answers, Framework } from "./types";

export interface Initiative {
  title: string;
  description: string;
  kind: "" | "Program" | "Project";
}

export interface RecordState {
  /** Version of the GPF-SB program that makes the record (passed in, so the engine stays pure). */
  appVersion: string;
  now?: string;
  configSource?: string;
  initiative: Initiative;
  answers: Answers;
  mainQuestion: string | null;
}

/**
 * The one version line used everywhere: the program version and the version
 * of the framework content, which are released separately, then the status the
 * framework itself states (metadata.status), so an edited status is shown.
 */
export function versionLabel(appVersion: string, cfg: Framework): string {
  return `App v${appVersion} (draft). Framework content v${cfg.metadata.version}. ${cfg.metadata.status.trim()}`;
}

/**
 * The framework's disclaimers, without one that only repeats its status
 * (as in framework content 0.3.0), because versionLabel already shows it.
 */
export function recordDisclaimers(cfg: Framework): string[] {
  return cfg.disclaimers.filter((d) => d.trim() !== cfg.metadata.status.trim());
}

const typeRef = (t: { id: string; name: string } | null) => (t ? { id: t.id, name: t.name } : null);

export function buildRecord(cfg: Framework, state: RecordState) {
  const problems: string[] = [];
  const init = state.initiative;
  if (!init.title.trim()) problems.push("Give the initiative a short title (step 1).");

  const tier = computeTier(cfg, state.answers);
  if (!tier.complete) problems.push(`Answer all ${cfg.criteria.length} risk questions (step 2).`);

  const question = cfg.mainQuestions.find((q) => q.id === state.mainQuestion) ?? null;
  if (!question) problems.push("Choose the main question (step 3).");

  const advice = tier.complete && tier.level && question ? getAdvice(cfg, question.id, tier.level) : null;

  const record = {
    recordType: "GPF-SB initiative record",
    app: { name: "GPF-SB", version: state.appVersion },
    framework: {
      name: cfg.metadata.name,
      version: cfg.metadata.version,
      status: cfg.metadata.status.trim(),
      configSource: state.configSource ?? "built-in",
    },
    createdAt: state.now ?? new Date().toISOString(),
    initiative: {
      title: init.title.trim(),
      description: init.description.trim(),
      kind: init.kind,
    },
    risk: {
      answers: cfg.criteria.map((c) => {
        const v = Number(state.answers[c.id]) || null;
        return { criterion: c.label, level: v, meaning: v ? (c.levels.find((l) => l.level === v)?.label ?? "") : "" };
      }),
      level: tier.level,
      tier: tier.tier?.name ?? null,
      setBy: tier.setBy.map((id) => cfg.criteria.find((c) => c.id === id)?.label ?? id),
      tierRequires: tier.tier?.requires ?? null,
    },
    mainQuestion: question?.label ?? null,
    advice: advice
      ? { advised: typeRef(advice.advised), alternative: typeRef(advice.alternative), dataRule: advice.dataRule }
      : null,
    nextSteps: nextSteps(cfg, init.kind),
  };
  return { record, problems };
}

export type InitiativeRecord = ReturnType<typeof buildRecord>["record"];

/** Escape characters that would break a Markdown table cell or line. */
function md(text: unknown): string {
  return String(text === null || text === undefined || text === "" ? "-" : text)
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ");
}

export function recordToMarkdown(cfg: Framework, r: InitiativeRecord): string {
  const L: string[] = [];
  L.push("# " + md(r.initiative.title), "");
  L.push("> " + versionLabel(r.app.version, cfg), "");
  L.push(`- Program: GPF-SB app ${r.app.version}`);
  L.push(`- Framework content: ${r.framework.name}, version ${r.framework.version} (configuration: ${md(r.framework.configSource)})`);
  L.push("- Record created: " + r.createdAt);
  if (r.initiative.kind) L.push("- Program or project: " + md(r.initiative.kind));
  if (r.initiative.description) L.push("- Description: " + md(r.initiative.description));
  L.push("", "## Risk level", "", "| Criterion | Level | Meaning |", "|---|---|---|");
  r.risk.answers.forEach((a) => L.push(`| ${md(a.criterion)} | ${md(a.level)} | ${md(a.meaning)} |`));
  L.push("", `- Risk level: ${md(r.risk.level)} (${md(r.risk.tier)}), set by: ${md(r.risk.setBy.join(", "))}`);
  L.push("- What the tier requires: " + md(r.risk.tierRequires));
  L.push("", "## Main question and advice", "", "- Main question: " + md(r.mainQuestion));
  if (r.advice?.advised) {
    L.push(`- Advised type: ${md(`${r.advice.advised.name} (${r.advice.advised.id})`)}`);
    L.push(`- Allowed alternative: ${md(r.advice.alternative ? `${r.advice.alternative.name} (${r.advice.alternative.id})` : "none")}`);
    L.push("- Data rule: " + md(r.advice.dataRule));
  }
  L.push("", "## Next steps at each approval step");
  r.nextSteps.forEach((s) => {
    L.push("", `### ${s.id}: ${md(s.gate)}`, "", "- Check: " + md(s.check));
    if (s.applies !== "yes") L.push("- Applies: " + s.applies);
    L.push(`- BSP area: ${md(s.bspArea)}${s.bspReferences.length ? ` (${md(s.bspReferences.join("; "))})` : ""}`);
  });
  L.push("", "## Disclaimers", "");
  recordDisclaimers(cfg).forEach((d) => L.push("- " + d));
  if (cfg.bspNote) L.push("- " + cfg.bspNote);
  L.push("");
  return L.join("\n");
}

export function recordToJson(r: InitiativeRecord): string {
  return JSON.stringify(r, null, 2) + "\n";
}

/** A safe file name, for example gpfsb-record-leave-request-form-2026-12-22.md */
export function recordFileName(r: InitiativeRecord, ext: "md" | "json"): string {
  const slug =
    r.initiative.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "initiative";
  return `gpfsb-record-${slug}-${r.createdAt.slice(0, 10)}.${ext}`;
}
