// SPDX-License-Identifier: Apache-2.0
// Comparisons for the "What if" view and the Developer User preview. Both only
// read the framework: the tier and the advice come from the same rules as the
// wizard.

import { getAdvice, type Advice } from "./advice";
import { computeTier, joinAnd } from "./tier";
import type { Answers, Framework, Tier } from "./types";

export interface Case {
  answers: Answers;
  mainQuestion: string;
}

export interface Assessment {
  tier: Tier | null;
  advice: Advice | null;
  /** Names of the risk questions this case has no answer for. */
  missing: string[];
}

/** The tier and the advice for one case, or what is missing. */
export function assess(cfg: Framework, c: Case): Assessment {
  const r = computeTier(cfg, c.answers);
  const missing = r.missing.map((id) => cfg.criteria.find((x) => x.id === id)?.label.trim() || "a new criterion");
  const ok = r.complete && r.level !== null;
  const known = cfg.mainQuestions.some((q) => q.id === c.mainQuestion);
  return { tier: ok ? r.tier : null, advice: ok && known ? getAdvice(cfg, c.mainQuestion, r.level!) : null, missing };
}

export interface Changes {
  tier: boolean;
  advised: boolean;
  alternative: boolean;
  dataRule: boolean;
  requires: boolean;
}

export function changesBetween(a: Assessment, b: Assessment): Changes {
  return {
    tier: a.tier?.level !== b.tier?.level,
    advised: a.advice?.advised.id !== b.advice?.advised.id,
    alternative: a.advice?.alternative?.id !== b.advice?.alternative?.id,
    dataRule: a.advice?.dataRule !== b.advice?.dataRule,
    requires: a.tier?.requires !== b.tier?.requires,
  };
}

/** What a changed answer does, in one or two short sentences. */
export function whatIfSummary(a: Assessment, b: Assessment): string {
  if (!a.tier || !b.tier || !a.advice || !b.advice) return "";
  const c = changesBetween(a, b);
  const tier = c.tier
    ? `The tier ${b.tier.level > a.tier.level ? "rises" : "falls"} from ${a.tier.name} to ${b.tier.name}`
    : `The tier stays at ${a.tier.name}`;
  const type = c.advised
    ? `the advised prototype changes from ${a.advice.advised.name} to ${b.advice.advised.name}`
    : `the advised prototype stays the same`;
  const also = [c.alternative && "what else is allowed", c.dataRule && "the data it may use"].filter((x): x is string => Boolean(x));
  const first = `${tier}, ${c.tier === c.advised ? "and" : "but"} ${type}.`;
  return also.length ? `${first} ${cap(joinAnd(also))} also ${also.length > 1 ? "change" : "changes"}.` : first;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One sentence for a cell of the advice table. */
export function cellSentence(cfg: Framework, questionId: string, level: number): string {
  const q = cfg.mainQuestions.find((x) => x.id === questionId);
  const t = cfg.tiers.find((x) => x.level === level);
  const a = getAdvice(cfg, questionId, level);
  if (!q || !t) return "";
  if (!a) return `There is no advice yet for ${q.label} at ${t.name}.`;
  return `When the main question is ${q.label} and the risk is ${t.name}, the advised type is ${a.advised.name}, and ${
    a.alternative ? `${a.alternative.name} is also allowed` : "nothing else is allowed"
  }.`;
}

/** How an edited framework treats one made-up example, next to the one it started from. */
export function editEffect(base: Framework, draft: Framework, c: Case): string[] {
  const a = assess(base, c);
  const b = assess(draft, c);
  if (b.missing.length && b.missing.join() === a.missing.join()) return [];
  if (b.missing.length) return [`No advice: it has no answer for ${joinAnd(b.missing)}.`];
  if (!b.advice) {
    return a.advice || a.missing.length
      ? [draft.mainQuestions.some((q) => q.id === c.mainQuestion) ? "No advice: its cell in the advice table is empty." : "No advice: its main question was removed."]
      : [];
  }
  if (!a.advice) return [`It now gets advice: ${b.advice.advised.name}, at ${b.tier!.name}.`];
  const d = changesBetween(a, b);
  const out: string[] = [];
  if (d.tier) out.push(`Tier: ${a.tier!.name} becomes ${b.tier!.name}.`);
  if (d.advised) out.push(`Advised type: ${a.advice.advised.name} becomes ${b.advice.advised.name}.`);
  if (d.alternative) out.push(`Also allowed: ${a.advice.alternative?.name ?? "nothing"} becomes ${b.advice.alternative?.name ?? "nothing"}.`);
  if (d.dataRule) out.push("The data rule changes.");
  if (d.requires && !d.tier) out.push(`What ${b.tier!.name} requires changes.`);
  return out;
}
