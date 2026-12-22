// SPDX-License-Identifier: Apache-2.0
import { Check } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { navigate, routes } from "@/lib/router";
import { springNoBounce } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { StepLayout } from "./StepLayout";

/** Framework User, step 3 of 4: what must the prototype mainly find out? */
export function QuestionStep() {
  const { config } = useFramework();
  const { mainQuestion, setMainQuestion } = useWizard();
  const reduce = useReducedMotion();
  const ok = config.mainQuestions.some((q) => q.id === mainQuestion);

  return (
    <StepLayout
      step={3}
      within={ok ? 1 : 0}
      title="What must the prototype find out?"
      intro={<p className="mt-4 text-body-lg text-ink-muted">Choose the one main question the prototype has to answer.</p>}
      nav={{
        backTo: routes.userRisk,
        nextLabel: "See my prototype",
        canContinue: ok,
        onNext: () => ok && navigate(routes.userPrototype),
        hint: "Choose a main question to continue.",
      }}
    >
      <RadioGroup
        aria-label="Main question"
        value={mainQuestion ?? ""}
        onValueChange={setMainQuestion}
        className="mt-8 grid gap-3 sm:grid-cols-2"
      >
        {config.mainQuestions.map((q) => {
          const on = q.id === mainQuestion;
          return (
            <RadioGroupItem
              key={q.id}
              value={q.id}
              className={cn(
                "lift group relative flex h-full flex-col items-start rounded-[28px] p-5 pr-14 text-left transition-[background-color,box-shadow,transform] duration-[180ms]",
                on
                  ? "bg-selected shadow-[inset_0_0_0_2px_var(--color-ring-green),var(--shadow-2)]"
                  : "bg-chip hover:bg-chip-hover",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-5 top-5 grid size-6 place-items-center rounded-full",
                  !on && "shadow-[inset_0_0_0_1.5px_var(--color-ink-quiet)]",
                )}
              >
                <AnimatePresence initial={false}>
                  {on && (
                    <m.span
                      className="absolute inset-0 grid place-items-center rounded-full bg-ring-green text-white"
                      initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={springNoBounce}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </m.span>
                  )}
                </AnimatePresence>
              </span>
              <span className={cn("text-body-lg font-[540]", on ? "text-link" : "text-ink")}>{q.label}</span>
              <span className="mt-1 text-body text-ink">{q.asks}</span>
              {q.example && <span className="mt-3 text-label text-ink-muted">For example: {q.example}</span>}
            </RadioGroupItem>
          );
        })}
      </RadioGroup>
    </StepLayout>
  );
}
