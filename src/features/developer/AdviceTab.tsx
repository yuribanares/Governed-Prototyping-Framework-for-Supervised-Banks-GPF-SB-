// SPDX-License-Identifier: Apache-2.0
import { Info } from "lucide-react";
import { selectClass, fieldClass } from "@/components/form/fields";
import { setAdviceCell } from "@/engine";
import { cn } from "@/lib/utils";
import { useDeveloper } from "@/state/developer-context";
import { IssueLine, TabIntro } from "./parts";

export function AdviceTab() {
  const { draft, update, issues } = useDeveloper();
  const types = draft.prototypeTypes;

  return (
    <div className="space-y-4">
      <TabIntro>
        For every main question and risk level, choose the advised prototype type, an allowed alternative if any, and the data
        the prototype may use.
      </TabIntro>
      <p className="flex max-w-[68ch] gap-2 text-body text-ink-muted">
        <Info className="mt-[2px] size-4 shrink-0 text-link" aria-hidden="true" />
        Prototype types (M1 to M5) and the approval steps (gates) are not edited here. Change them in config/framework.json.
      </p>
      {draft.mainQuestions.map((q) => {
        const rowIssues = issues.filter((i) => i.path === `advice.${q.id}` || i.path.startsWith(`advice.${q.id}.`));
        return (
          <section key={q.id} aria-labelledby={`adv-${q.id}`} className="rounded-[28px] bg-surface p-5 shadow-1 sm:p-6">
            <h3 id={`adv-${q.id}`} className="text-body-lg font-[540] text-ink">
              {q.label.trim() || "Untitled main question"}
              {q.asks && <span className="ml-2 text-body font-normal text-ink-muted">{q.asks}</span>}
            </h3>
            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              {draft.levels.map((lv) => {
                const cell = draft.advice[q.id]?.[String(lv.value)] ?? { advised: "", alternative: null, dataRule: "" };
                const p = `advice.${q.id}.${lv.value}`;
                const cellIssues = issues.filter((i) => i.path === p || i.path.startsWith(p + "."));
                const bad = (k: string) => cellIssues.some((i) => i.path === `${p}.${k}` || i.path === p);
                const base = `adv-${q.id}-${lv.value}`;
                return (
                  <fieldset
                    key={lv.value}
                    className={cn(
                      "rounded-[20px] bg-canvas p-4",
                      cellIssues.some((i) => i.severity === "error") && "shadow-[inset_0_0_0_2px_var(--color-error)]",
                    )}
                  >
                    <legend className="sr-only">
                      {q.label}, {lv.label}
                    </legend>
                    <p aria-hidden="true" className="text-label-strong text-ink-muted">
                      {lv.label}
                    </p>
                    <label htmlFor={`${base}-adv`} className="mt-3 block text-label-strong text-ink">
                      Advised type
                    </label>
                    <select
                      id={`${base}-adv`}
                      className={cn(selectClass, "mt-1.5")}
                      value={cell.advised}
                      aria-invalid={bad("advised")}
                      onChange={(e) => update((d) => setAdviceCell(d, q.id, lv.value, { advised: e.target.value }))}
                    >
                      <option value="">Choose a type</option>
                      {types.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.id}: {t.name}
                        </option>
                      ))}
                    </select>
                    <label htmlFor={`${base}-alt`} className="mt-3 block text-label-strong text-ink">
                      Alternative (optional)
                    </label>
                    <select
                      id={`${base}-alt`}
                      className={cn(selectClass, "mt-1.5")}
                      value={cell.alternative ?? ""}
                      aria-invalid={bad("alternative")}
                      onChange={(e) => update((d) => setAdviceCell(d, q.id, lv.value, { alternative: e.target.value || null }))}
                    >
                      <option value="">None</option>
                      {types.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.id}: {t.name}
                        </option>
                      ))}
                    </select>
                    <label htmlFor={`${base}-data`} className="mt-3 block text-label-strong text-ink">
                      Data rule
                    </label>
                    <textarea
                      id={`${base}-data`}
                      rows={4}
                      className={cn(fieldClass, "mt-1.5 min-h-[112px] resize-y bg-surface")}
                      value={cell.dataRule}
                      aria-invalid={bad("dataRule")}
                      onChange={(e) => update((d) => setAdviceCell(d, q.id, lv.value, { dataRule: e.target.value }))}
                    />
                  </fieldset>
                );
              })}
            </div>
            {rowIssues.length > 0 && (
              <ul className="mt-4 space-y-1">
                {rowIssues.map((i) => (
                  <li key={i.path + i.message}>
                    <IssueLine issue={i} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
