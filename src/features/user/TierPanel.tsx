import { RiskBars } from "@/components/framework/RiskBars";
import { TierName } from "@/components/framework/TierName";
import { tierReason, type Answers, type Framework } from "@/engine";
import type { TierView } from "./tier-view";

/** Text for a screen-reader live region; render it once, outside both variants. */
export function tierAnnouncement(cfg: Framework, answers: Answers, { tier }: TierView): string {
  return tier ? `${tierReason(cfg, answers)} Requires: ${tier.requires}` : "No risk tier yet.";
}

/**
 * Live risk tier: one bar per question, the highest marked, and one sentence
 * on why. "panel" sits beside the questions on wide screens; "bar" is the
 * compact version pinned to the bottom on smaller ones.
 */
export function TierPanel({ cfg, answers, view, variant = "panel" }: { cfg: Framework; answers: Answers; view: TierView; variant?: "panel" | "bar" }) {
  const { tier } = view;
  const reason = tierReason(cfg, answers);
  const count = `${view.answered} of ${view.total} answered`;

  if (variant === "bar") {
    return (
      <div className="flex items-center gap-4">
        <RiskBars cfg={cfg} answers={answers} mini className="w-[124px] shrink-0" />
        <div className="min-w-0 flex-1">
          <TierName cfg={cfg} tier={tier} size="sm" />
          <p className="mt-0.5 text-label text-ink-muted">{reason || count}</p>
        </div>
      </div>
    );
  }

  return (
    <aside aria-labelledby="tier-panel-title" className="rounded-[28px] bg-surface p-5 shadow-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="tier-panel-title" className="text-body font-[540] text-ink">
          Risk tier
        </h2>
        <span className="text-label text-ink-quiet">{count}</span>
      </div>
      <TierName cfg={cfg} tier={tier} className="mt-3" />
      <RiskBars cfg={cfg} answers={answers} className="mt-5" />
      {/* Fixed room for the sentence, so nothing else shifts when it changes. */}
      <p className="mt-5 min-h-[72px] text-body text-ink">{reason || "Answer a question and its bar rises. The highest bar sets the tier."}</p>
      {tier && (
        <div className="mt-4 rounded-[16px] bg-canvas px-4 py-3">
          <h3 className="text-label text-ink-muted">What {tier.name} requires</h3>
          <p className="mt-0.5 text-body text-ink">{tier.requires}</p>
        </div>
      )}
    </aside>
  );
}
