// SPDX-License-Identifier: Apache-2.0
import { app } from "@/content/app";
import { buildRecord } from "@/engine";
import { routes } from "@/lib/router";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { StepLayout } from "./StepLayout";

const STEP_OF: [RegExp, string][] = [
  [/step 1/, routes.userDescribe],
  [/step 2/, routes.userRisk],
  [/step 3/, routes.userQuestion],
];

/** Shown in place of a result while an answer is still missing: what, and where to give it. */
export function MissingAnswers({ title }: { title: string }) {
  const { config } = useFramework();
  const wiz = useWizard();
  const { problems } = buildRecord(config, { appVersion: app.version, initiative: wiz.initiative, answers: wiz.risk, mainQuestion: wiz.mainQuestion });
  return (
    <StepLayout step={4} title={title} intro={<p className="mt-4 text-body-lg text-ink-muted">A few answers are still needed first.</p>}>
      <ul className="mt-8 space-y-2">
        {problems.map((p) => (
          <li key={p}>
            <a
              href={`#${STEP_OF.find(([re]) => re.test(p))?.[1] ?? routes.userDescribe}`}
              className="flex items-center justify-between gap-4 rounded-[20px] bg-chip px-5 py-4 text-body text-ink hover:bg-chip-hover"
            >
              {p}
              <span className="text-button text-link">Go there</span>
            </a>
          </li>
        ))}
      </ul>
    </StepLayout>
  );
}
