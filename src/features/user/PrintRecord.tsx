// SPDX-License-Identifier: Apache-2.0
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { PrototypeDrawing } from "@/components/framework/PrototypeDrawing";
import { app } from "@/content/app";
import { levelWord, recordDisclaimers, tierReason, versionLabel, type Advice, type Answers, type Framework, type InitiativeRecord, type MainQuestion, type Tier } from "@/engine";

/** The one-page summary. Shown only when printing or saving as PDF. */
export function PrintRecord({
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
  const { title, kind, description } = record.initiative;
  const h = "text-[10pt] font-[600] leading-[13pt]";
  return (
    <article data-print-record className="hidden text-[9.5pt] leading-[13pt] print:block">
      <p className="border-b border-black pb-1.5 font-[600]">{/not bank policy/i.test(cfg.metadata.status) ? "Draft." : "Draft, not bank policy."} {versionLabel(app.version, cfg)}</p>

      <header className="mt-3">
        <h1 className="break-words text-[13pt] leading-[17pt]">{title}</h1>
        <p className="break-words">
          {kind && `${kind}. `}
          {description}
        </p>
      </header>

      <section className="mt-3 flex items-center gap-6 rounded-[10pt] border border-black px-4 py-3">
        <div className="flex-1">
          <p>Advised prototype</p>
          <h2 className="text-[20pt] leading-[25pt]">{advice.advised.name}</h2>
          <p>{advice.advised.whatItIs}</p>
        </div>
        <PrototypeDrawing id={advice.advised.id} className="w-[34mm] shrink-0" />
      </section>

      <div className="mt-3 grid grid-cols-2 gap-x-7">
        <div className="space-y-2.5">
          <section>
            <h2 className={h}>Why this one</h2>
            <p>
              <LevelGlyph level={tier.level} className="mr-1.5 h-2.5" />
              {tier.name}, {levelWord(cfg, tier.level)} risk. {tierReason(cfg, answers)}
            </p>
            <p>
              Main question: {question.label}. {question.asks}
            </p>
          </section>
          <section>
            <h2 className={h}>What {tier.name} requires</h2>
            <p>{tier.requires}</p>
          </section>
          <section>
            <h2 className={h}>What you may use</h2>
            <p>{advice.dataRule}</p>
            <p>Also allowed: {advice.alternative ? `${advice.alternative.name} (${advice.alternative.id})` : "nothing else"}.</p>
          </section>
        </div>
        <section>
          <h2 className={h}>Answers</h2>
          <ul>
            {record.risk.answers.map((a) => (
              <li key={a.criterion}>
                {a.criterion}: {a.meaning} (level {a.level})
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-3">
        <h2 className={h}>What happens next</h2>
        <ul>
          {record.nextSteps.map((s) => (
            <li key={s.id} className="grid grid-cols-[46mm_1fr] gap-x-3 border-t border-black/25 py-1">
              <span>
                {s.id}, {s.gate}
              </span>
              <span>
                {s.applies === "no, projects only" && "Does not apply to a program. "}
                {s.applies === "only if it is a project" && "Only if this is a project. "}
                {s.check}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-3 border-t border-black pt-1.5 text-[7.5pt] leading-[10pt]">
        <p>
          Made with {record.framework.name}, {record.framework.configSource === "built-in" ? "built-in framework" : record.framework.configSource}, on{" "}
          {record.createdAt.slice(0, 10)}. {recordDisclaimers(cfg).join(" ")}
        </p>
      </footer>
    </article>
  );
}
