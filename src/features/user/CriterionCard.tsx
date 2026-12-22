import { useId } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { levelLabel, type Criterion, type Framework } from "@/engine";
import { springNoBounce } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One risk criterion; its three levels are radio tiles. All labels come from the config. */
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

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="text-body-lg font-[540] text-ink">
        {criterion.label}
      </h2>
      <p id={helpId} className="mt-1 text-body text-ink-muted">
        {criterion.help}
      </p>

      <RadioGroup
        aria-labelledby={titleId}
        aria-describedby={helpId}
        value={value ? String(value) : ""}
        onValueChange={(v) => onChange(Number(v))}
        className="mt-4 gap-2"
      >
        {criterion.levels.map((opt) => {
          const checked = value === opt.level;
          return (
            <RadioGroupItem
              key={opt.level}
              value={String(opt.level)}
              className={cn(
                "lift group grid w-full grid-cols-[24px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-1 rounded-[20px] px-4 py-3.5 text-left sm:grid-cols-[24px_168px_minmax(0,1fr)] sm:items-center",
                "transition-[background-color,box-shadow,transform] duration-[180ms]",
                checked
                  ? "bg-selected shadow-[inset_0_0_0_2px_var(--color-ring-green),var(--shadow-2)] hover:shadow-[inset_0_0_0_2px_var(--color-ring-green),var(--shadow-lift)]"
                  : "bg-chip hover:bg-chip-hover",
              )}
            >
              {/* Radio mark: an outlined circle that fills with a check when chosen. */}
              <span
                aria-hidden="true"
                className={cn(
                  "relative grid size-6 place-items-center rounded-full transition-[box-shadow] duration-[180ms] max-sm:row-span-2 max-sm:mt-[-2px]",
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
              <span className={cn("flex items-center gap-2.5 text-label", checked ? "text-link" : "text-ink-muted")}>
                <LevelGlyph level={opt.level} className="h-3" barClassName="w-[3.5px]" offClassName="bg-ink-quiet/25" />
                <span className={checked ? "font-[540]" : undefined}>{levelLabel(cfg, opt.level)}</span>
              </span>
              <span className="text-body text-ink max-sm:col-start-2">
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
