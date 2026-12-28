// SPDX-License-Identifier: Apache-2.0
import { useEffect, useMemo } from "react";
import { FileDown, FileJson, Printer, RotateCcw } from "lucide-react";
import * as m from "motion/react-m";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { TypeName } from "@/components/framework/TypeName";
import { Button } from "@/components/ui/button";
import { app } from "@/content/app";
import { buildRecord, getAdvice, recordDisclaimers, recordFileName, recordToJson, recordToMarkdown, versionLabel } from "@/engine";
import { downloadText } from "@/lib/download";
import { useRise } from "@/lib/motion";
import { navigate, routes } from "@/lib/router";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { PrintRecord } from "./PrintRecord";
import { ResultTabs } from "./ResultTabs";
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
  const rise = useRise(12);

  const view = useMemo(() => tierView(config, wiz.risk), [config, wiz.risk]);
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
      quietTitle
      title={`Your prototype for ${record.initiative.title}`}
    >
      <div className="no-print">
        {/* One strong answer. */}
        <m.section
          variants={rise}
          initial="hidden"
          animate="show"
          aria-labelledby="advised-name"
          className="mt-3 grid items-center gap-x-8 gap-y-5 rounded-[32px] bg-selected px-6 py-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,270px)] sm:px-9"
        >
          <div>
            <h2 id="advised-name" className="text-balance text-hero text-ink max-sm:text-[34px] max-sm:leading-[40px]">
              <TypeName name={advice.advised.name} />
            </h2>
            <p className="mt-3 text-body-lg text-ink">{advice.advised.whatItIs}</p>
            <p className="mt-3 text-body text-ink">
              The advice table gives this type when the main question is <strong className="font-[600]">{question.label}</strong> and the risk is{" "}
              <strong className="font-[600]">{tier.name}</strong>.
            </p>
          </div>
          <PrototypeDrawing id={advice.advised.id} className="w-full max-sm:max-w-[180px]" />
        </m.section>

        <ResultTabs cfg={config} answers={wiz.risk} record={record} advice={advice} question={question} tier={tier} />

        <div className="mt-7 flex flex-wrap items-center gap-2">
          <Button variant="chip" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            Print or save as PDF
          </Button>
          <Button variant="chip" onClick={() => downloadText(recordFileName(record, "md"), recordToMarkdown(config, record), "text/markdown")}>
            <FileDown aria-hidden="true" />
            Download Markdown
          </Button>
          <Button variant="chip" onClick={() => downloadText(recordFileName(record, "json"), recordToJson(record), "application/json")}>
            <FileJson aria-hidden="true" />
            Download JSON
          </Button>
          <Button variant="ghost" onClick={startOver} className="sm:ml-auto">
            <RotateCcw aria-hidden="true" />
            Start over
          </Button>
        </div>
      </div>

      <PrintRecord cfg={config} record={record} advice={advice} question={question} tier={tier} />

      <p className="mt-6 text-label text-ink-quiet">{versionLabel(app.version, config)}</p>
      <details className="no-print text-label text-ink-quiet">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center text-link underline underline-offset-2">Read the full notices</summary>
        <ul className="max-w-[90ch] space-y-1">
          {recordDisclaimers(config).map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </details>
    </StepLayout>
  );
}
