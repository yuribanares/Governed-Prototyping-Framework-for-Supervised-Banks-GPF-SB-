// SPDX-License-Identifier: Apache-2.0
// Tier rule: the tier is the HIGHEST level reached on any criterion.

import type { Answers, Criterion, Framework, Tier } from "./types";

export interface TierResult {
  /** Highest level reached, or null when nothing valid is answered. */
  level: number | null;
  tier: Tier | null;
  /** Ids of every criterion that reached the highest level. */
  setBy: string[];
  complete: boolean;
  /** Ids of criteria with no valid answer. */
  missing: string[];
}

/**
 * `answers` maps criterion id to level. Unanswered or out-of-range answers are
 * listed in `missing` (never guessed); the level shown is then provisional.
 */
export function computeTier(cfg: Framework, answers: Answers | undefined): TierResult {
  const a = answers ?? {};
  const maxLevel = cfg.levels.length;
  const missing: string[] = [];
  let level = 0;
  for (const c of cfg.criteria) {
    const v = Number(a[c.id]);
    if (!Number.isInteger(v) || v < 1 || v > maxLevel) missing.push(c.id);
    else if (v > level) level = v;
  }
  const setBy = level === 0 ? [] : cfg.criteria.filter((c) => Number(a[c.id]) === level).map((c) => c.id);
  const tier = cfg.tiers.find((t) => t.level === level) ?? null;
  return { level: level || null, tier, setBy, complete: missing.length === 0, missing };
}

/** The criteria that set the tier, with the label of the level each reached. */
export function setByDetails(cfg: Framework, answers: Answers, result: TierResult): { criterion: Criterion; levelLabel: string }[] {
  return result.setBy
    .map((id) => cfg.criteria.find((c) => c.id === id))
    .filter((c): c is Criterion => Boolean(c))
    .map((criterion) => ({
      criterion,
      levelLabel: criterion.levels.find((l) => l.level === Number(answers[criterion.id]))?.label ?? "",
    }));
}

/** The general label for a level, for example "Level 2 (medium)". */
export function levelLabel(cfg: Framework, level: number): string {
  return cfg.levels.find((l) => l.value === level)?.label ?? `Level ${level}`;
}
