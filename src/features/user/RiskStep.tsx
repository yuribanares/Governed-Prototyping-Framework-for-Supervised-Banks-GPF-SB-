// SPDX-License-Identifier: Apache-2.0
import { useMemo } from "react";
import { navigate, routes } from "@/lib/router";
import { useFramework } from "@/state/framework-context";
import { useWizard } from "@/state/wizard-context";
import { CriterionCard } from "./CriterionCard";
import { StepLayout } from "./StepLayout";
import { TierPanel, tierAnnouncement } from "./TierPanel";
import { tierView } from "./tier-view";

/** Framework User, step 2 of 4: rate the initiative on each risk criterion. */
export function RiskStep() {
  const { config } = useFramework();
  const { risk, setRisk } = useWizard();
  const view = useMemo(() => tierView(config, risk), [config, risk]);
  const left = view.total - view.answered;
  const hint = `Answer ${left === view.total ? "all" : "the remaining"} ${left} ${left === 1 ? "criterion" : "criteria"} to continue.`;

  return (
    <>
      <StepLayout
        step={2}
        within={view.answered / view.total}
        title="How risky will it be once live?"
        intro={<p className="mt-3 text-body-lg text-ink-muted">{config.tierRule.judgeAs}</p>}
        aside={<TierPanel cfg={config} answers={risk} view={view} />}
        bar={<TierPanel cfg={config} answers={risk} view={view} variant="bar" />}
        nav={{
          backTo: routes.userDescribe,
          canContinue: view.complete,
          onNext: () => view.complete && navigate(routes.userQuestion),
          hint,
        }}
      >
        <div className="mt-7 space-y-7">
          {config.criteria.map((c) => (
            <CriterionCard key={c.id} cfg={config} criterion={c} value={risk[c.id]} onChange={(lvl) => setRisk(c.id, lvl)} />
          ))}
        </div>
      </StepLayout>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {tierAnnouncement(config, risk, view)}
      </p>
    </>
  );
}
