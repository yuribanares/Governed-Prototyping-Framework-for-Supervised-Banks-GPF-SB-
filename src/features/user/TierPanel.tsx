import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import type { TierView } from "./tier-view";
import { easeOutSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

const tierText = ["text-ink-quiet", "text-tier-1", "text-tier-2", "text-tier-3"];

/** Text for a screen-reader live region; render it once, outside both variants. */
export function tierAnnouncement(result: TierView): string {
  const { tier } = result;
  if (!tier) return "No risk tier yet.";
  return `Risk tier ${tier.level}. Set by ${result.setBy.map((s) => s.criterion.label).join(", ")}. Requires: ${tier.requires}`;
}

function remainingNote(result: TierView): string {
  const left = result.total - result.answered;
  if (left === 0) return "All criteria answered.";
  // Under the "max" rule, further answers can only keep or raise the tier.
  return `${left} of ${result.total} criteria left. Answering them can keep this tier or raise it, never lower it.`;
}

/** Remembers the previous tier so the numeral slides in the direction of change. */
function useDirection(level: number): number {
  const [state, setState] = useState({ level, dir: 1 });
  if (state.level !== level) {
    const dir = level > state.level ? 1 : -1;
    setState({ level, dir });
    return dir;
  }
  return state.dir;
}

const numeralVariants = {
  enter: (dir: number) => ({ opacity: 0, y: dir * 18 }),
  center: { opacity: 1, y: 0 },
  exit: (dir: number) => ({ opacity: 0, y: dir * -18 }),
};

function Numeral({ level, size }: { level: number; size: "lg" | "sm" }) {
  const travel = useDirection(level);
  const dir = useReducedMotion() ? 0 : travel;
  const box = size === "lg" ? "h-[64px] w-[44px] text-[60px] leading-[64px]" : "h-10 w-7 text-[36px] leading-10";
  return (
    <span aria-hidden="true" className={cn("relative block overflow-hidden", box)}>
      <AnimatePresence initial={false} custom={dir}>
        <m.span
          key={level}
          custom={dir}
          variants={numeralVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.32, ease: easeOutSoft }}
          className={cn("absolute inset-0 text-center font-[320] tabular-nums", tierText[level])}
        >
          {level === 0 ? "" : level}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

/** Cross-fades its content whenever `k` changes. */
function Fade({ k, children, className }: { k: string; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence initial={false} mode="wait">
      <m.div
        key={k}
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

/**
 * Live risk tier. "panel" is the sticky card beside the task on wide screens;
 * "bar" is the compact version pinned to the bottom on smaller screens.
 */
export function TierPanel({ result, ruleText, variant = "panel" }: { result: TierView; ruleText: string; variant?: "panel" | "bar" }) {
  const { tier } = result;
  const level = tier?.level ?? 0;
  const setByKey = result.setBy.map((s) => s.criterion.id).join(",");

  if (variant === "bar") {
    return (
      <div className="flex items-center gap-3.5">
        <Numeral level={level} size="sm" />
        <LevelGlyph level={level} animated className="h-7 gap-[3px]" barClassName="w-[5px]" />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-2">
            <span className="text-label-strong text-ink">
              {tier ? tier.name : "Risk tier"}
              {tier && !result.complete && <span className="font-normal text-ink-muted"> so far</span>}
            </span>
            <span className="ml-auto text-label text-ink-quiet">
              {result.answered} of {result.total} answered
            </span>
          </p>
          <Fade k={tier ? String(tier.level) : "none"} className="mt-0.5 text-label text-ink-muted">
            {tier ? tier.requires : "Answer a criterion to see the tier."}
          </Fade>
        </div>
      </div>
    );
  }

  return (
    <aside aria-labelledby="tier-panel-title" className="rounded-[28px] bg-surface p-7 shadow-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="tier-panel-title" className="text-label-strong text-ink">
          Risk tier
        </h2>
        <span className="text-label text-ink-quiet">
          {result.answered} of {result.total} answered
        </span>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <Numeral level={level} size="lg" />
        <LevelGlyph level={level} animated className="h-12 gap-[5px]" barClassName="w-[8px]" />
        <Fade k={tier ? `${tier.name}${result.complete ? "" : "-partial"}` : "none"} className="ml-1 text-body-lg text-ink">
          {tier ? tier.name : "Not set yet"}
          {tier && !result.complete && <span className="block text-label text-ink-muted">Tier so far</span>}
        </Fade>
      </div>

      <dl className="mt-6 space-y-5">
        <div>
          <dt className="text-label text-ink-quiet">What it requires</dt>
          <dd className="mt-1 text-body-lg text-ink">
            <Fade k={tier ? String(tier.level) : "none"}>
              {tier ? tier.requires : "Answer any criterion to see the tier and what it requires."}
            </Fade>
          </dd>
        </div>
        {tier && (
          <>
            <div>
              <dt className="text-label text-ink-quiet">{result.setBy.length > 1 ? "Set by these criteria" : "Set by"}</dt>
              <dd className="mt-1.5">
                <Fade k={setByKey}>
                  <ul className="space-y-1">
                    {result.setBy.map(({ criterion, levelLabel }) => (
                      <li key={criterion.id} className="text-body text-ink">
                        <span className="font-[540]">{criterion.label}</span>
                        <span className="text-ink-muted">: {levelLabel}</span>
                      </li>
                    ))}
                  </ul>
                </Fade>
              </dd>
            </div>
            <div>
              <dt className="text-label text-ink-quiet">When this tier applies</dt>
              <dd className="mt-1 text-body text-ink-muted">
                <Fade k={String(tier.level)}>{tier.when}</Fade>
              </dd>
            </div>
          </>
        )}
      </dl>

      <p className="mt-6 rounded-[20px] bg-canvas px-4 py-3.5 text-label text-ink-muted">
        {ruleText} {remainingNote(result)}
      </p>
    </aside>
  );
}
