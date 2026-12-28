import { useId } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { levelLabel, type Criterion, type Framework } from "@/engine";
import { springNoBounce } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One risk criterion; its three levels are radio tiles, low to high. All labels come from the config. */
export function CriterionCard({
  cfg,
  criterion,
  value,
  onChange,
}: {
  cfg: Framework;
  criterion: Criterion;
  value: number | undefined;
  onChange: (level: number) => void;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const titleId = `${id}-title`;
  const helpId = `${id}-help`;
  // Short answers sit side by side, low to high; long ones read better as rows.
  const rows = criterion.levels.some((l) => l.label.length > 60);

  return (
    <section aria-labelledby={titleId}>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 id={titleId} className="text-body-lg font-[540] text-ink">
          {criterion.label}
        </h2>
        <p id={helpId} className="text-body text-ink-muted">
          {criterion.help}
        </p>
      </div>

      <RadioGroup
        aria-labelledby={titleId}
        aria-describedby={helpId}
        value={value ? String(value) : ""}
        onValueChange={(v) => onChange(Number(v))}
        className={cn("mt-2.5 gap-2", !rows && "sm:auto-cols-fr sm:grid-flow-col")}
      >
        {criterion.levels.map((opt) => {
          const checked = value === opt.level;
          return (
            <RadioGroupItem
              key={opt.level}
              value={String(opt.level)}
              className={cn(
                "grid w-full grid-cols-[24px_minmax(0,1fr)] content-start items-start gap-x-3 rounded-[18px] px-3.5 py-2.5 text-left",
                rows ? "sm:grid-cols-[24px_116px_minmax(0,1fr)]" : "sm:h-full sm:gap-y-1.5 sm:py-3",
                "transition-[background-color,box-shadow] duration-[180ms]",
                checked
                  ? "bg-selected shadow-[inset_0_0_0_2px_var(--color-ring-green)]"
                  : "bg-chip hover:bg-chip-hover",
              )}
            >
              {/* Radio mark: an outlined circle that fills with a check when chosen. */}
              <span
                aria-hidden="true"
                className={cn(
                  "relative grid size-6 place-items-center rounded-full transition-[box-shadow] duration-[180ms] max-sm:row-span-2 max-sm:mt-2.5",
                  checked ? "shadow-none" : "shadow-[inset_0_0_0_1.5px_var(--color-ink-quiet)]",
                )}
              >
                <AnimatePresence initial={false}>
                  {checked && (
                    <m.span
                      key="on"
                      className="absolute inset-0 grid place-items-center rounded-full bg-ring-green text-white"
                      initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
                      transition={springNoBounce}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </m.span>
                  )}
                </AnimatePresence>
              </span>
              <span className={cn("flex min-h-6 items-center text-label max-sm:min-h-5", checked ? "text-link" : "text-ink-muted")}>
                <span className={checked ? "font-[540]" : undefined}>{levelLabel(cfg, opt.level)}</span>
              </span>
              <span className={cn("text-body text-ink max-sm:col-start-2", !rows && "sm:col-span-2")}>
                {opt.label}
                {opt.help && <span className="mt-0.5 block text-label text-ink-muted">{opt.help}</span>}
              </span>
            </RadioGroupItem>
          );
        })}
      </RadioGroup>
    </section>
  );
}
