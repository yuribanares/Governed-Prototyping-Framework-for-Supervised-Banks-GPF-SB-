// SPDX-License-Identifier: Apache-2.0
import { nextSteps, recordDisclaimers, type Advice, type Framework, type InitiativeRecord, type MainQuestion, type Tier } from "@/engine";

/** The whole record as plain text sections. Shown only when printing or saving as PDF. */
export function PrintRecord({
  cfg,
  record,
  advice,
  question,
  tier,
}: {
  cfg: Framework;
  record: InitiativeRecord;
  advice: Advice;
  question: MainQuestion;
  tier: Tier;
}) {
  return (
    <div data-print-record className="hidden space-y-4 text-body print:block">
      <p className="mt-2 text-label">
        GPF-SB initiative record. Program: GPF-SB app {record.app.version}. Framework content: {record.framework.name}, version{" "}
        {record.framework.version}. Created {record.createdAt}.
      </p>
      {record.initiative.kind && <p>Program or project: {record.initiative.kind}</p>}
      {record.initiative.description && <p>{record.initiative.description}</p>}
      <section className="print-avoid-break">
        <h2 className="text-heading">
          Advised prototype: {advice.advised.name} ({advice.advised.id})
        </h2>
        <p>{advice.advised.whatItIs}</p>
        <p>
          Risk: {tier.name}, set by {record.risk.setBy.join(", ")}. Main question: {question.label}. {question.asks}
        </p>
        <p>Also allowed: {advice.alternative ? `${advice.alternative.name} (${advice.alternative.id})` : "none"}.</p>
        <p>Data the prototype may use: {advice.dataRule}</p>
        <p>
          What {tier.name} requires: {tier.requires}
        </p>
      </section>
      <section className="print-avoid-break">
        <h2 className="font-[600]">Answers</h2>
        <ul>
          {record.risk.answers.map((a) => (
            <li key={a.criterion}>
              {a.criterion}: level {a.level}, {a.meaning}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-[600]">Next steps at each approval step</h2>
        <ol className="space-y-2">
          {nextSteps(cfg).map((s) => (
            <li key={s.id} className="print-avoid-break">
              {s.id}, {s.gate}: {s.check} BSP area: {s.bspArea}
              {s.bspReferences.length > 0 && <> ({s.bspReferences.join("; ")})</>}
            </li>
          ))}
        </ol>
      </section>
      <section className="text-label">
        {recordDisclaimers(cfg).map((d) => (
          <p key={d}>{d}</p>
        ))}
        {cfg.bspNote && <p>{cfg.bspNote}</p>}
      </section>
    </div>
  );
}
