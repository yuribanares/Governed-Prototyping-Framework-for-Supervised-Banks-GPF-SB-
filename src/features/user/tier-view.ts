// SPDX-License-Identifier: Apache-2.0
import { computeTier, setByDetails, type Answers, type Criterion, type Framework, type Tier } from "@/engine";

/** What the tier panel shows for the current answers. */
export interface TierView {
  tier: Tier | null;
  setBy: { criterion: Criterion; levelLabel: string }[];
  answered: number;
  total: number;
  complete: boolean;
}

export function tierView(cfg: Framework, answers: Answers): TierView {
  const r = computeTier(cfg, answers);
  return {
    tier: r.tier,
    setBy: setByDetails(cfg, answers, r),
    answered: cfg.criteria.length - r.missing.length,
    total: cfg.criteria.length,
    complete: r.complete,
  };
}
