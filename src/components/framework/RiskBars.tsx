// SPDX-License-Identifier: Apache-2.0
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { computeTier, type Answers, type Framework } from "@/engine";
import { easeOutSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * One bar per risk question, side by side. Each bar rises to the level
 * answered; the highest ones set the tier and are solid, with their number in
 * a filled disc, so colour is not the only signal. Only a bar whose answer
 * changed moves (a slide inside its track: transform only).
 *
 * "mini" drops the names, for the bar at the bottom of small screens. It is
 * hidden from screen readers there, because the tier is announced as text.
 */
export function RiskBars({ cfg, answers, mini = false, className }: { cfg: Framework; answers: Answers; mini?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const { setBy, missing } = computeTier(cfg, answers);
  const top = cfg.levels.length;
  const ease = { duration: 0.3, ease: easeOutSoft };

  return (
    <ul
      aria-label={mini ? undefined : "Level of each risk question"}
      aria-hidden={mini || undefined}
      className={cn("grid auto-cols-fr grid-flow-col gap-1", className)}
    >
      {cfg.criteria.map((c) => {
        const level = missing.includes(c.id) ? 0 : Number(answers[c.id]);
        const high = setBy.includes(c.id);
        const down = `${(1 - level / top) * 100}%`;
        const fill = cn("absolute inset-0 rounded-t-[8px]", high ? "bg-tier-3" : "bg-primary shadow-[inset_0_0_0_1.5px_var(--color-ring-green)]");
        return (
          <li key={c.id} data-criterion={c.id} data-highest={high || undefined} className="flex min-w-0 flex-col items-center">
            <span
              aria-hidden="true"
              className={cn(
                "grid place-items-center rounded-full tabular-nums",
                mini ? "size-5 text-[13px] leading-none" : "size-7 text-body",
                high ? "bg-tier-3 font-[600] text-white" : "text-ink-muted",
              )}
            >
              {level || ""}
            </span>
            <span
              aria-hidden="true"
              className={cn("relative mt-1.5 block w-full overflow-hidden rounded-[8px] bg-chip", mini ? "h-8 max-w-6" : "h-[120px] max-w-11")}
            >
              {reduce ? (
                <span data-bar className={fill} style={{ top: down }} />
              ) : (
                <m.span data-bar className={fill} initial={false} animate={{ y: down }} transition={ease} />
              )}
            </span>
            {!mini && (
              <span className={cn("mt-2 text-center text-[13px] leading-[17px] break-words", high ? "font-[540] text-ink" : "text-ink-muted")}>
                {c.label}
              </span>
            )}
            <span className="sr-only">{level ? `: level ${level} of ${top}${high ? ", highest" : ""}` : ": not answered yet"}</span>
          </li>
        );
      })}
    </ul>
  );
}
