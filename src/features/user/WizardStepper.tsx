import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { userSteps } from "./steps";

/**
 * Step pills for the Framework User flow, with a progress bar. `within`
 * (0 to 1) advances the bar through the current step as questions are answered.
 */
export function WizardStepper({ current, within = 0, className }: { current: number; within?: number; className?: string }) {
  const total = userSteps.length;
  const value = ((current - 1 + Math.max(0, Math.min(1, within))) / total) * 100;
  const currentLabel = userSteps.find((s) => s.n === current)?.label ?? "";

  return (
    <nav aria-label="Progress" className={className}>
      <p className="mb-3 text-label text-ink-muted sm:hidden">
        Step {current} of {total}: <span className="text-label-strong text-ink">{currentLabel}</span>
      </p>
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {userSteps.map((step) => {
          const done = step.n < current;
          const active = step.n === current;
          return (
            <li key={step.n} className="min-w-0">
              <span
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-label transition-colors duration-200",
                  active && "bg-selected text-link shadow-[inset_0_0_0_1.5px_var(--color-ring-green)]",
                  done && "bg-chip text-ink-muted",
                  !done && !active && "text-ink-quiet",
                  "max-sm:pr-1.5",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-label-strong tabular-nums",
                    active && "bg-ring-green text-white",
                    done && "bg-surface text-link",
                    !done && !active && "bg-chip text-ink-muted",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={2.5} /> : step.n}
                </span>
                <span className={cn("whitespace-nowrap", active && "text-label-strong", "max-sm:sr-only")}>
                  <span className="sr-only">
                    Step {step.n}
                    {done ? ", completed" : active ? ", current" : ""}:{" "}
                  </span>
                  {step.label}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <Progress value={Math.round(value)} aria-label={`Overall progress, step ${current} of ${total}`} className="mt-4" />
    </nav>
  );
}
