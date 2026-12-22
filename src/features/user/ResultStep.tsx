// SPDX-License-Identifier: Apache-2.0
import { useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, FileDown, FileJson, Printer, RotateCcw } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { useGlowLevel } from "@/components/shell/glow-context";
import { Button } from "@/components/ui/button";
import { app } from "@/content/app";
import { buildRecord, getAdvice, nextSteps, recordDisclaimers, recordFileName, recordToJson, recordToMarkdown, versionLabel } from "@/engine";
import { downloadText } from "@/lib/download";
import { staggerParent, useRise } from "@/lib/motion";
import { href, navigate, routes } from "@/lib/router";
import { cn } from "@/lib/utils";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { StepLayout } from "./StepLayout";
import { tierView } from "./tier-view";

const STEP_OF: [RegExp, string][] = [
  [/step 1/, routes.userDescribe],
  [/step 2/, routes.userRisk],
  [/step 3/, routes.userQuestion],
];

/** Framework User, step 4 of 4: the advised prototype and what follows. */
export function ResultStep() {
  const { config, preview } = useFramework();
  const wiz = useWizard();
  const rise = useRise(12, 0.5);
  const [open, setOpen] = useState(false);
  const stepsId = useId();

  const view = useMemo(() => tierView(config, wiz.risk), [config, wiz.risk]);
  useGlowLevel(view.tier?.level ?? 0);
  const { record, problems } = useMemo(
    () =>
      buildRecord(config, {
        appVersion: app.version,
        now: wiz.createdAt ?? undefined,
        configSource: preview ? "edited in Developer User (preview)" : "built-in",
        initiative: wiz.initiative,
        answers: wiz.risk,
        mainQuestion: wiz.mainQuestion,
      }),
    [config, preview, wiz.createdAt, wiz.initiative, wiz.risk, wiz.mainQuestion],
  );

  // The record's date is fixed the first time the result is shown.
  const { createdAt, setCreatedAt } = wiz;
  useEffect(() => {
    if (problems.length === 0 && !createdAt) setCreatedAt(new Date().toISOString());
  }, [problems.length, createdAt, setCreatedAt]);

  if (problems.length > 0) {
    return (
      <StepLayout step={4} title="Your prototype" intro={<p className="mt-4 text-body-lg text-ink-muted">A few answers are still needed first.</p>}>
        <ul className="mt-8 space-y-2">
          {problems.map((p) => {
            const to = STEP_OF.find(([re]) => re.test(p))?.[1] ?? routes.userDescribe;
            return (
              <li key={p}>
                <a href={`#${to}`} className="lift flex items-center justify-between gap-4 rounded-[20px] bg-chip px-5 py-4 text-body text-ink">
                  {p}
                  <span className="text-button text-link">Go there</span>
                </a>
              </li>
            );
          })}
        </ul>
      </StepLayout>
    );
  }

  const advice = getAdvice(config, wiz.mainQuestion!, view.tier!.level)!;
  const question = config.mainQuestions.find((q) => q.id === wiz.mainQuestion)!;
  const tier = view.tier!;
  const steps = nextSteps(config);

  const startOver = () => {
    if (window.confirm("Start over? Your answers on this page will be cleared.")) {
      wiz.reset();
      navigate(routes.userDescribe);
    }
  };

  return (
    <StepLayout
      step={4}
      within={1}
      wide
      title="Your prototype"
      intro={
        <p className="mt-3 text-body-lg text-ink-muted">
          For <span className="font-[540] text-ink">{record.initiative.title}</span>
          {record.initiative.kind && <span>, a {record.initiative.kind.toLowerCase()}</span>}
        </p>
      }
    >
      {/* Print header: what this page is, from which framework, and when. */}
      <p className="hidden text-label print:mt-2 print:block">
        GPF-SB initiative record. Program: GPF-SB app {record.app.version}. Framework content: {record.framework.name}, version{" "}
        {record.framework.version}. Created {record.createdAt}.
      </p>

      <m.div variants={staggerParent} initial="hidden" animate="show" className="mt-8 space-y-4">
        {/* Hero: the advised type */}
        <m.section
          variants={rise}
          aria-labelledby="advised-name"
          className="print-avoid-break rounded-[40px] bg-selected px-6 py-8 sm:px-10 sm:py-10"
        >
          <p className="text-label-strong text-link">Advised prototype</p>
          <h2 id="advised-name" className="mt-2 text-balance text-display text-ink max-sm:text-[30px] max-sm:leading-[38px]">
            <NameWithChip name={advice.advised.name} chip={advice.advised.id} />
          </h2>
          <p className="mt-3 max-w-[60ch] text-body-lg text-ink">{advice.advised.whatItIs}</p>

          <h3 className="mt-7 text-label-strong text-ink">Why it fits</h3>
          <ul className="mt-2 space-y-2 text-body text-ink">
            <li className="flex items-start gap-3">
              <LevelGlyph level={tier.level} className="mt-[3px] h-3.5" />
              <span>
                <span className="font-[540]">{tier.name}</span>
                {view.setBy.length === view.total
                  ? `: every criterion is at level ${tier.level}.`
                  : `, set by ${joinAnd(view.setBy.map((s) => s.criterion.label.toLowerCase()))}.`}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-ring-green" />
              <span>
                Main question: <span className="font-[540]">{question.label}</span>. {question.asks}
              </span>
            </li>
          </ul>
        </m.section>

        <div className="grid gap-4 sm:grid-cols-2">
          <m.section variants={rise} aria-labelledby="alt-h" className="print-avoid-break rounded-[28px] bg-canvas p-6">
            <h2 id="alt-h" className="text-label-strong text-ink-muted">
              Also allowed
            </h2>
            {advice.alternative ? (
              <>
                <p className="mt-2 text-body-lg font-[540] text-ink">
                  {advice.alternative.name} <span className="text-label text-ink-muted">({advice.alternative.id})</span>
                </p>
                <p className="mt-1 text-body text-ink-muted">{advice.alternative.whatItIs}</p>
              </>
            ) : (
              <p className="mt-2 text-body text-ink">No alternative is allowed for this question at this tier. Use the advised type.</p>
            )}
          </m.section>
          <m.section variants={rise} aria-labelledby="req-h" className="print-avoid-break rounded-[28px] bg-canvas p-6">
            <h2 id="req-h" className="text-label-strong text-ink-muted">
              What {tier.name} requires
            </h2>
            <p className="mt-2 text-body-lg text-ink">{tier.requires}</p>
            <p className="mt-1 text-body text-ink-muted">{tier.when}</p>
          </m.section>
        </div>

        <m.section variants={rise} aria-labelledby="data-h" className="print-avoid-break rounded-[28px] bg-canvas p-6">
          <h2 id="data-h" className="text-label-strong text-ink-muted">
            Data the prototype may use
          </h2>
          <p className="mt-2 text-body-lg text-ink">{advice.dataRule}</p>
        </m.section>

        {/* Next steps: read-only, collapsible on screen, always printed. */}
        <m.section variants={rise} className="rounded-[28px] bg-canvas">
          <h2>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={stepsId}
              onClick={() => setOpen((o) => !o)}
              className="no-print flex w-full items-center justify-between gap-4 rounded-[28px] px-6 py-5 text-left text-body-lg font-[540] text-ink hover:bg-chip/60"
            >
              Next steps at each approval step
              <ChevronDown
                aria-hidden="true"
                className={cn("size-5 shrink-0 text-ink-muted transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
              />
            </button>
            <span className="hidden px-6 pt-5 print:block">Next steps at each approval step</span>
          </h2>
          <AnimatePresence initial={false}>
            {open && (
              <m.div
                key="steps"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="no-print"
              >
                <StepsList id={stepsId} steps={steps} note={config.bspNote} />
              </m.div>
            )}
          </AnimatePresence>
          <div className="hidden print:block">
            <StepsList steps={steps} note={config.bspNote} />
          </div>
        </m.section>

        {/* What the user entered */}
        <m.section variants={rise} aria-labelledby="answers-h" className="print-avoid-break rounded-[28px] bg-canvas p-6">
          <h2 id="answers-h" className="text-label-strong text-ink-muted">
            Your answers
          </h2>
          {record.initiative.description && <p className="mt-2 text-body text-ink">{record.initiative.description}</p>}
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-body sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
            {record.risk.answers.map((a) => (
              <div key={a.criterion} className="contents">
                <dt className="text-ink-muted">{a.criterion}</dt>
                <dd className="text-ink">
                  Level {a.level}: {a.meaning}
                </dd>
              </div>
            ))}
            <div className="contents">
              <dt className="text-ink-muted">Main question</dt>
              <dd className="text-ink">{record.mainQuestion}</dd>
            </div>
          </dl>
        </m.section>
      </m.div>

      <div className="no-print mt-8 flex flex-wrap gap-2">
        <Button onClick={() => downloadText(recordFileName(record, "md"), recordToMarkdown(config, record), "text/markdown")}>
          <FileDown aria-hidden="true" />
          Download Markdown
        </Button>
        <Button variant="chip" onClick={() => downloadText(recordFileName(record, "json"), recordToJson(record), "application/json")}>
          <FileJson aria-hidden="true" />
          Download JSON
        </Button>
        <Button variant="chip" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print or save as PDF
        </Button>
        <Button variant="ghost" onClick={startOver} className="sm:ml-auto">
          <RotateCcw aria-hidden="true" />
          Start over
        </Button>
      </div>
      <p className="no-print mt-4 text-label text-ink-quiet">
        Files are made in your browser. The record holds what you entered, the advice, the date, and the app and framework versions.{" "}
        <a className="text-link underline underline-offset-2" href={href(routes.userQuestion)}>
          Change the main question
        </a>
      </p>

      <ul className="mt-8 space-y-1 text-label text-ink-quiet">
        <li>{versionLabel(app.version, config)}</li>
        {recordDisclaimers(config).map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </StepLayout>
  );
}

/** The name, with its id chip kept on the same line as the last word. */
function NameWithChip({ name, chip }: { name: string; chip: string }) {
  const cut = name.lastIndexOf(" ");
  return (
    <>
      {cut > 0 && name.slice(0, cut + 1)}
      <span className="whitespace-nowrap">
        {name.slice(cut + 1)}
        <span className="ml-3 relative bottom-[0.15em] inline-block rounded-full bg-surface px-2.5 py-0.5 align-middle text-label-strong text-link">
          {chip}
        </span>
      </span>
    </>
  );
}

/** "a", "a and b", "a, b and c" */
function joinAnd(items: string[]): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

function StepsList({ id, steps, note }: { id?: string; steps: ReturnType<typeof nextSteps>; note?: string }) {
  return (
    <div id={id} className="px-6 pb-6">
      <ol className="space-y-3">
        {steps.map((s) => (
          <li key={s.id} className="print-avoid-break rounded-[20px] bg-surface px-5 py-4">
            <p className="flex flex-wrap items-baseline gap-x-2 text-body font-[540] text-ink">
              <span className="text-label-strong text-link">{s.id}</span>
              {s.gate}
            </p>
            <p className="mt-1 text-body text-ink">{s.check}</p>
            <p className="mt-1 text-label text-ink-muted">
              BSP area: {s.bspArea}
              {s.bspReferences.length > 0 && <> ({s.bspReferences.join("; ")})</>}
            </p>
          </li>
        ))}
      </ol>
      {note && <p className="mt-4 text-label text-ink-muted">{note}</p>}
    </div>
  );
}
