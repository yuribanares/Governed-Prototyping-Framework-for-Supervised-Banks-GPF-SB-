import * as React from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { easeOutSoft } from "@/lib/motion";

/** Determinate progress bar. The fill animates with scaleX (transform only). */
function Progress({
  value,
  max = 100,
  className,
  indicatorClassName,
  ...props
}: React.ComponentProps<"div"> & { value: number; max?: number; indicatorClassName?: string }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const reduce = useReducedMotion();
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative h-1 w-full overflow-hidden rounded-full bg-chip", className)}
      {...props}
    >
      {reduce ? (
        // Reduced motion: a plain width, set at once (no transform, no animation).
        <div className={cn("h-full rounded-full bg-ring-green", indicatorClassName)} style={{ width: `${pct * 100}%` }} />
      ) : (
        <m.div
          className={cn("h-full w-full origin-left rounded-full bg-ring-green", indicatorClassName)}
          initial={false}
          animate={{ scaleX: pct }}
          transition={{ duration: 0.35, ease: easeOutSoft }}
        />
      )}
    </div>
  );
}

export { Progress };
