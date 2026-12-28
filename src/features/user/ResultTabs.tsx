// SPDX-License-Identifier: Apache-2.0
import * as Tabs from "@radix-ui/react-tabs";
import { ChevronLeft } from "lucide-react";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { RiskBars } from "@/components/framework/RiskBars";
import { TypeName } from "@/components/framework/TypeName";
import { Button } from "@/components/ui/button";
import { nextSteps, tierReason, type Advice, type Answers, type Framework, type InitiativeRecord, type MainQuestion, type Tier } from "@/engine";
import { href, routes } from "@/lib/router";

const TABS = [
  { value: "why", label: "Why this one" },
  { value: "use", label: "What you may use" },
  { value: "next", label: "What happens next" },
];

/** Everything behind the answer, one part at a time. */
export function ResultTabs({
  cfg,
  answers,
  record,
  advice,
  question,
  tier,
}: {
  cfg: Framework;
  answers: Answers;
  record: InitiativeRecord;
  advice: Advice;
  question: MainQuestion;
  tier: Tier;
}) {
  const panel = "pt-6 outline-offset-4 sm:min-h-[300px]";
  return (
    <Tabs.Root defaultValue="why" className="mt-5">
      <Tabs.List aria-label="About this advice" className="grid grid-cols-3 gap-1 rounded-[26px] bg-chip p-1">
        {TABS.map((t) => (
          <Tabs.Trigger
            key={t.value}
            value={t.value}
            className="min-h-11 rounded-[22px] px-1 py-1.5 text-label-strong text-ink-muted sm:text-button transition-colors duration-150 hover:text-ink data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-[inset_0_0_0_2px_var(--color-ring-green)]"
          >
            {t.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      <Tabs.Content value="why" className={panel}>
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div>
            <RiskBars cfg={cfg} answers={answers} />
            <p className="mt-5 text-body text-ink">{tierReason(cfg, answers)}</p>
          </div>
          <div>
            <h3 className="text-body font-[540] text-ink">Your answers</h3>
            <dl className="mt-2 space-y-2 text-body">
              {record.risk.answers.map((a) => (
                <div key={a.criterion}>
                  <dt className="inline text-ink-muted">{a.criterion}: </dt>
                  <dd className="inline text-ink">{a.meaning}</dd>
                </div>
              ))}
              <div>
                <dt className="inline text-ink-muted">Main question: </dt>
                <dd className="inline text-ink">
                  {question.label}. {question.asks}
                </dd>
              </div>
            </dl>
            <Button variant="chip" asChild className="mt-5">
              <a href={href(routes.userQuestion)}>
                <ChevronLeft aria-hidden="true" className="-ml-1.5" />
                Change the main question
              </a>
            </Button>
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="use" className={panel}>
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
          <section aria-labelledby="data-h">
            <h3 id="data-h" className="text-body font-[540] text-ink">
              Data it may use
            </h3>
            <p className="mt-2 text-body-lg text-ink">{advice.dataRule}</p>
            {/masked/i.test(advice.dataRule) && (
              <p className="mt-3 text-body text-ink-muted">
                Masked data is real data with identifying details hidden. Made-up data is invented for the test.
              </p>
            )}
          </section>
          <section aria-labelledby="alt-h">
            <h3 id="alt-h" className="text-body font-[540] text-ink">
              Also allowed
            </h3>
            {advice.alternative ? (
              <div className="mt-2 flex items-start gap-5">
                <div className="min-w-0 flex-1">
                  <p className="text-body-lg text-ink"><TypeName name={advice.alternative.name} /></p>
                  <p className="mt-1 text-body text-ink-muted">{advice.alternative.whatItIs}</p>
                </div>
                <PrototypeDrawing id={advice.alternative.id} className="w-[120px] shrink-0" />
              </div>
            ) : (
              <p className="mt-2 text-body-lg text-ink">Nothing else. Use the advised type.</p>
            )}
          </section>
        </div>
      </Tabs.Content>

      <Tabs.Content value="next" className={panel}>
        <h3 className="text-body font-[540] text-ink">What {tier.name} requires</h3>
        <p className="mt-1 text-body-lg text-ink">{tier.requires}</p>
        <h3 className="mt-6 text-body font-[540] text-ink">The check at each approval step</h3>
        <ol className="mt-2 divide-y divide-chip-hover">
          {nextSteps(cfg).map((s) => (
            <li key={s.id} className="grid gap-x-6 py-3 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
              <p className="text-body font-[540] text-ink">
                {s.gate} <span className="text-label font-normal text-ink-muted">({s.id})</span>
              </p>
              <p className="text-body text-ink">{s.check}</p>
            </li>
          ))}
        </ol>
      </Tabs.Content>
    </Tabs.Root>
  );
}
