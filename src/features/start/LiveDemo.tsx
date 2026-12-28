// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { RiskBars } from "@/components/framework/RiskBars";
import { TypeName } from "@/components/framework/TypeName";
import { TierName } from "@/components/framework/TierName";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { demoExamples as examples } from "@/content/examples";
import { computeTier, getAdvice } from "@/engine";
import { easeOutSoft } from "@/lib/motion";
import { navigate, routes } from "@/lib/router";
import { cn } from "@/lib/utils";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";

/** Home: pick a made-up idea and see its tier and advised prototype at once. */
export function LiveDemo() {
  const { config } = useFramework();
  const wiz = useWizard();
  const reduce = useReducedMotion();
  const [id, setId] = useState("leave");

  const ex = examples.find((e) => e.id === id)!;
  const result = computeTier(config, ex.answers);
  const question = config.mainQuestions.find((q) => q.id === ex.mainQuestion);
  const advice = result.complete && result.level && question ? getAdvice(config, question.id, result.level) : null;

  const open = () => {
    if (wiz.started && !window.confirm("Open this example? Your current answers will be replaced.")) return;
    wiz.loadExample(ex);
    navigate(routes.userDescribe);
  };

  return (
    <section aria-labelledby="demo-title" className="min-w-0 rounded-[32px] bg-surface p-5 shadow-2 sm:p-6">
      <h2 id="demo-title" className="text-body-lg font-[540] text-ink">
        Pick a made-up idea
      </h2>
      <RadioGroup aria-labelledby="demo-title" value={id} onValueChange={setId} className="mt-3 grid gap-2 sm:flex">
        {examples.map((e) => {
          const on = e.id === id;
          return (
            <RadioGroupItem
              key={e.id}
              value={e.id}
              className={cn(
                "flex min-h-11 flex-auto items-center gap-2 rounded-[22px] px-3 py-2 text-left text-label-strong transition-colors duration-150",
                on ? "bg-selected text-link shadow-[inset_0_0_0_2px_var(--color-ring-green)]" : "bg-chip text-ink hover:bg-chip-hover",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 rounded-full",
                  on ? "bg-surface shadow-[inset_0_0_0_5px_var(--color-ring-green)]" : "shadow-[inset_0_0_0_1.5px_var(--color-ink-quiet)]",
                )}
              />
              {e.title}
            </RadioGroupItem>
          );
        })}
      </RadioGroup>

      {advice && question ? (
        <>
          <div className="mt-5 grid gap-x-7 gap-y-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:grid-rows-[1fr_auto]">
            <div>
              <TierName cfg={config} tier={result.tier} />
              <RiskBars cfg={config} answers={ex.answers} className="mt-4" />
            </div>
            <div className="flex flex-col sm:row-span-2">
              <div className="grid">
              <AnimatePresence initial={false}>
                <m.div
                  key={advice.advised.id}
                  className="col-start-1 row-start-1"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.3, ease: easeOutSoft }}
                >
                  <PrototypeDrawing id={advice.advised.id} className="w-full max-w-[210px]" />
                  <p className="mt-3 text-label text-ink-muted">Advised prototype</p>
                  <p data-testid="demo-advised" className="text-[22px] font-[400] leading-7 text-ink">
                    <TypeName name={advice.advised.name} />
                  </p>
                </m.div>
              </AnimatePresence>
              </div>
              <p className="mt-2 text-body text-ink-muted">It must answer: {question.asks}</p>
            </div>
            <Button onClick={open} className="sm:justify-self-start">
              Open this example
              <ChevronRight aria-hidden="true" className="-mr-1.5" />
            </Button>
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {ex.title}: {result.tier?.name}. Advised prototype: {advice.advised.name}.
          </p>
        </>
      ) : (
        <p className="mt-6 text-body text-ink-muted">
          Your edited framework asks for answers this example does not have. Choose Framework User to try it with your own answers.
        </p>
      )}
    </section>
  );
}
