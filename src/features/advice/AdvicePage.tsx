// SPDX-License-Identifier: Apache-2.0
import { useState, type KeyboardEvent } from "react";
import { MapPin } from "lucide-react";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { TypeName } from "@/components/framework/TypeName";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cellSentence, computeTier, getAdvice, levelWord } from "@/engine";
import { pointerMoved } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";

const MOVES: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** The whole advice table. Pointing at, focusing or tapping a cell explains it in one sentence. */
export function AdvicePage() {
  const { config } = useFramework();
  const { risk, mainQuestion } = useWizard();
  const r = computeTier(config, risk);
  const mine = r.complete && r.level && config.mainQuestions.some((q) => q.id === mainQuestion) ? { q: mainQuestion!, level: r.level } : null;
  const [at, setAt] = useState(mine ?? { q: config.mainQuestions[0]?.id ?? "", level: config.tiers[0]?.level ?? 1 });
  const isMine = (q: string, level: number) => mine?.q === q && mine.level === level;
  const advice = getAdvice(config, at.q, at.level);

  // Arrow keys move between cells; Tab also reaches every one.
  const onKey = (e: KeyboardEvent, row: number, col: number) => {
    const move = MOVES[e.key];
    if (!move) return;
    e.preventDefault();
    document.querySelector<HTMLElement>(`[data-cell="${row + move[0]}-${col + move[1]}"]`)?.focus();
  };

  return (
    <main id="main" className="mx-auto w-full max-w-[1088px] flex-1 px-4 pb-6 pt-4 sm:px-8 lg:pt-2">
      <div className="rounded-[32px] bg-surface px-5 py-7 shadow-2 sm:px-8">
        <h1 tabIndex={-1} data-autofocus className="text-display text-ink outline-none max-sm:text-[30px] max-sm:leading-[38px]">
          Advice table
        </h1>
        <p className="mt-2 max-w-[70ch] text-body-lg text-ink-muted">
          The main question and the risk tier together give the prototype type. Choose any cell to read it as a sentence.
        </p>

        <div className="mt-5 flex min-h-[116px] items-center gap-5 rounded-[24px] bg-selected px-5 py-4 max-sm:min-h-[172px]">
          <p aria-live="polite" data-testid="cell-sentence" className="flex-1 text-body-lg text-ink">
            {cellSentence(config, at.q, at.level)}
            {isMine(at.q, at.level) && <span className="mt-1 block text-body font-[540] text-link">This is your result.</span>}
          </p>
          {advice && <PrototypeDrawing id={advice.advised.id} className="w-[120px] shrink-0 max-sm:hidden" />}
        </div>

        {/* Wide screens: the whole table. */}
        <table className="mt-5 hidden w-full table-fixed border-separate border-spacing-1.5 md:table">
          <caption className="sr-only">Advised prototype type for each main question and risk tier</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[24%] px-3 text-left text-label font-normal text-ink-muted">
                Main question
              </th>
              {config.tiers.map((t) => (
                <th
                  key={t.level}
                  scope="col"
                  data-on={t.level === at.level || undefined}
                  className={cn("rounded-[14px] px-3 py-2 text-left text-body font-[540] text-ink transition-colors duration-150", t.level === at.level && "bg-selected")}
                >
                  <span className="flex items-center gap-2.5">
                    <LevelGlyph level={t.level} className="h-4" />
                    {t.name}, {levelWord(config, t.level)} risk
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.mainQuestions.map((q, row) => (
              <tr key={q.id}>
                <th
                  scope="row"
                  data-on={q.id === at.q || undefined}
                  className={cn("rounded-[14px] px-3 py-2 text-left text-body font-[540] text-ink transition-colors duration-150", q.id === at.q && "bg-selected")}
                >
                  {q.label}
                </th>
                {config.tiers.map((t, col) => {
                  const a = getAdvice(config, q.id, t.level);
                  const on = q.id === at.q && t.level === at.level;
                  const line = q.id === at.q || t.level === at.level;
                  const pick = () => setAt({ q: q.id, level: t.level });
                  return (
                    <td key={t.level} className="h-px p-0">
                      <button
                        type="button"
                        data-cell={`${row}-${col}`}
                        aria-pressed={on}
                        // Only a real movement counts, not the page opening under a resting pointer.
                        onMouseMove={() => !on && pointerMoved() && pick()}
                        onFocus={pick}
                        onClick={pick}
                        onKeyDown={(e) => onKey(e, row, col)}
                        className={cn(
                          "flex h-full min-h-[58px] w-full flex-col items-start justify-center rounded-[14px] px-3 py-2 text-left text-body text-ink transition-colors duration-150",
                          on ? "bg-primary font-[540] shadow-[inset_0_0_0_2px_var(--color-tier-3)]" : line ? "bg-selected" : "bg-chip",
                        )}
                      >
                        <TypeName name={a?.advised.name ?? "No advice yet"} />
                        {isMine(q.id, t.level) && <Mine />}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Phones: one risk level at a time. */}
        <div className="mt-5 md:hidden">
          <RadioGroup
            aria-label="Risk tier"
            orientation="horizontal"
            value={String(at.level)}
            onValueChange={(v) => setAt({ q: at.q, level: Number(v) })}
            className="auto-cols-fr grid-flow-col gap-1 rounded-[26px] bg-chip p-1"
          >
            {config.tiers.map((t) => (
              <RadioGroupItem
                key={t.level}
                value={String(t.level)}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center rounded-[22px] px-1 py-1.5 text-label-strong",
                  t.level === at.level ? "bg-surface text-ink shadow-[inset_0_0_0_2px_var(--color-ring-green)]" : "text-ink-muted",
                )}
              >
                {t.name}
                <span className="text-label font-normal">{levelWord(config, t.level)}</span>
              </RadioGroupItem>
            ))}
          </RadioGroup>
          <ul className="mt-3 space-y-1.5">
            {config.mainQuestions.map((q) => {
              const a = getAdvice(config, q.id, at.level);
              const on = q.id === at.q;
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setAt({ q: q.id, level: at.level })}
                    className={cn(
                      "flex min-h-[58px] w-full flex-col items-start rounded-[16px] px-4 py-2 text-left transition-colors duration-150",
                      on ? "bg-primary shadow-[inset_0_0_0_2px_var(--color-tier-3)]" : "bg-chip",
                    )}
                  >
                    <span className={cn("text-label", on ? "text-ink" : "text-ink-muted")}>{q.label}</span>
                    <span className="text-body text-ink">{a?.advised.name ?? "No advice yet"}</span>
                    {isMine(q.id, at.level) && <Mine />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </main>
  );
}

const Mine = () => (
  <span className="mt-0.5 inline-flex items-center gap-1 text-label font-[540] text-link">
    <MapPin aria-hidden="true" className="size-3.5" />
    Your result
  </span>
);
