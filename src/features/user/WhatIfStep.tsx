// SPDX-License-Identifier: Apache-2.0
import { useState, type ReactNode } from "react";
import { ChevronLeft, Equal, RotateCcw, Shuffle } from "lucide-react";
import { selectClass } from "@/components/form/fields";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { TierName } from "@/components/framework/TierName";
import { TypeName } from "@/components/framework/TypeName";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { assess, changesBetween, computeTier, levelLabel, tierReason, whatIfSummary, type Assessment } from "@/engine";
import { href, routes } from "@/lib/router";
import { cn } from "@/lib/utils";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { MissingAnswers } from "./MissingAnswers";
import { StepLayout } from "./StepLayout";

const MAIN = "main-question";

/** Try one different answer. The user's own answers and record never change here. */
export function WhatIfStep() {
  const { config } = useFramework();
  const { initiative, risk, mainQuestion } = useWizard();
  const mine = computeTier(config, risk);
  // Start with the answer that sets the tier when there is only one, else the main question.
  const start = mine.level !== 1 && mine.setBy.length === 1 ? mine.setBy[0]! : MAIN;
  const [ask, setAsk] = useState(start);
  const [value, setValue] = useState<string | null>(null);

  const now = assess(config, { answers: risk, mainQuestion: mainQuestion ?? "" });
  if (!initiative.title.trim() || !now.advice || !now.tier) return <MissingAnswers title="What if one answer changed?" />;

  const criterion = config.criteria.find((c) => c.id === ask);
  const current = criterion ? String(risk[criterion.id]) : mainQuestion!;
  const options = criterion
    ? criterion.levels.map((l) => ({ value: String(l.level), name: levelLabel(config, l.level), text: l.label }))
    : config.mainQuestions.map((q) => ({ value: q.id, name: q.label, text: q.asks }));
  const chosen = value ?? current;
  const changed = chosen !== current;
  const thenRisk = criterion ? { ...risk, [criterion.id]: Number(chosen) } : risk;
  const then = assess(config, {
    answers: thenRisk,
    mainQuestion: criterion ? mainQuestion! : chosen,
  });

  const restart = () => {
    setAsk(start);
    setValue(null);
  };

  return (
    <StepLayout
      step={4}
      within={1}
      wide
      title="What if one answer changed?"
      intro={<p className="mt-2 text-body-lg text-ink-muted">Try a different answer. Your own answers stay as they are.</p>}
    >
      <div className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <div>
          <label htmlFor="what-if-question" className="text-body font-[540] text-ink">
            Answer to change
          </label>
          <select
            id="what-if-question"
            className={cn(selectClass, "mt-2")}
            value={ask}
            onChange={(e) => {
              setAsk(e.target.value);
              setValue(null);
            }}
          >
            {config.criteria.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
            <option value={MAIN}>Main question</option>
          </select>
          <RadioGroup aria-label="Different answer" value={chosen} onValueChange={setValue} className="mt-3 gap-2">
            {options.map((o) => {
              const on = o.value === chosen;
              return (
                <RadioGroupItem
                  key={o.value}
                  value={o.value}
                  className={cn(
                    "grid min-h-11 grid-cols-[16px_minmax(0,1fr)] gap-x-3 rounded-[18px] px-3.5 py-2.5 text-left transition-colors duration-150",
                    on ? "bg-selected shadow-[inset_0_0_0_2px_var(--color-ring-green)]" : "bg-chip hover:bg-chip-hover",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 size-4 rounded-full",
                      on ? "bg-surface shadow-[inset_0_0_0_5px_var(--color-ring-green)]" : "shadow-[inset_0_0_0_1.5px_var(--color-ink-quiet)]",
                    )}
                  />
                  <span>
                    <span className={cn("block text-label", on ? "font-[540] text-link" : "text-ink-muted")}>
                      {o.name}
                      {o.value === current && " (your answer)"}
                    </span>
                    <span className="block text-body text-ink">{o.text}</span>
                  </span>
                </RadioGroupItem>
              );
            })}
          </RadioGroup>
        </div>

        <div>
          <p aria-live="polite" className="text-body-lg text-ink lg:min-h-[81px]">
            {changed ? whatIfSummary(now, then) : "Choose a different answer. Until then, both sides are the same."}
            {changed && criterion && now.tier.level === then.tier?.level && ` ${tierReason(config, thenRisk)}`}
          </p>
          <Compare now={now} then={then} />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        <Button asChild>
          <a href={href(routes.userPrototype)}>
            <ChevronLeft aria-hidden="true" className="-ml-1.5" />
            Back to my answers
          </a>
        </Button>
        <Button variant="chip" onClick={restart}>
          <RotateCcw aria-hidden="true" />
          Start again
        </Button>
      </div>
    </StepLayout>
  );
}

/** Old and new advice in two columns. Each part that differs is tinted and says "Changed". */
function Compare({ now, then }: { now: Assessment; then: Assessment }) {
  const { config } = useFramework();
  const diff = changesBetween(now, then);
  const rows: { key: string; label: string; changed: boolean; cell: (a: Assessment) => ReactNode }[] = [
    { key: "tier", label: "Risk", changed: diff.tier, cell: (a) => <TierName cfg={config} tier={a.tier} size="sm" /> },
    {
      key: "advised",
      label: "Advised prototype",
      changed: diff.advised,
      cell: (a) =>
        a.advice && (
          <>
            <PrototypeDrawing id={a.advice.advised.id} className="mb-2 w-full max-w-[130px]" />
            <span className="text-body-lg">
              <TypeName name={a.advice.advised.name} />
            </span>
          </>
        ),
    },
    { key: "alternative", label: "Also allowed", changed: diff.alternative, cell: (a) => a.advice?.alternative ? <TypeName name={a.advice.alternative.name} /> : "Nothing else" },
    { key: "data", label: "Data it may use", changed: diff.dataRule, cell: (a) => a.advice?.dataRule },
    { key: "requires", label: "What the tier requires", changed: diff.requires, cell: (a) => a.tier?.requires },
  ];
  return (
    <table className="mt-4 w-full table-fixed border-separate border-spacing-x-1.5 border-spacing-y-0 text-left">
      <caption className="sr-only">Your advice next to the advice with one answer changed</caption>
      <thead>
        <tr>
          <th scope="col" className="px-3 text-body font-[600] text-ink">
            Now
          </th>
          <th scope="col" className="px-3 text-body font-[600] text-ink">
            What if
          </th>
        </tr>
      </thead>
      {rows.map((r) => (
        <tbody key={r.key} data-row={r.key} data-changed={r.changed || undefined}>
          <tr>
            <th scope="rowgroup" colSpan={2} className="px-3 pb-1 pt-3 text-label font-normal text-ink-muted">
              <span className="flex min-h-6 items-center justify-between gap-2">
                {r.label}
                  <span className={cn("inline-flex items-center gap-1.5", r.changed ? "rounded-full bg-tier-3 px-2.5 py-0.5 font-[540] text-white" : "text-ink-quiet")}>
                    {r.changed ? <Shuffle aria-hidden="true" className="size-3.5" /> : <Equal aria-hidden="true" className="size-3.5" />}
                    {r.changed ? "Changed" : "Same"}
                  </span>
              </span>
            </th>
          </tr>
          <tr className="align-top">
            <td className="rounded-[14px] bg-canvas px-3 py-2.5 text-body text-ink">{r.cell(now)}</td>
            <td className={cn("rounded-[14px] px-3 py-2.5 text-body text-ink", r.changed ? "bg-selected shadow-[inset_0_0_0_2px_var(--color-ring-green)]" : "bg-canvas")}>
              {r.cell(then)}
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}
