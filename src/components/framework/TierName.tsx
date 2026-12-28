// SPDX-License-Identifier: Apache-2.0
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { levelWord, type Framework, type Tier } from "@/engine";
import { easeOutSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** A tier as a shape (raised bars), a name and a word. It moves only when the tier changes. */
export function TierName({ cfg, tier, size = "lg", className }: { cfg: Framework; tier: Tier | null; size?: "lg" | "sm"; className?: string }) {
  const reduce = useReducedMotion();
  const lg = size === "lg";
  return (
    <span className={cn("grid", className)}>
      <AnimatePresence initial={false}>
        <m.span
          key={tier?.level ?? 0}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.25, ease: easeOutSoft }}
          className={cn("col-start-1 row-start-1 flex items-center text-ink", lg ? "gap-3" : "gap-2")}
        >
          <LevelGlyph level={tier?.level ?? 0} className={lg ? "h-7 gap-1" : "h-4"} barClassName={lg ? "w-1.5" : undefined} />
          <span className={lg ? "text-heading" : "text-body font-[540]"}>{tier ? `${tier.name}, ${levelWord(cfg, tier.level)} risk` : "No tier yet"}</span>
        </m.span>
      </AnimatePresence>
    </span>
  );
}
