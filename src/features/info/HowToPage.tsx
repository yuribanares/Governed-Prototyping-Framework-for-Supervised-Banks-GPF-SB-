// SPDX-License-Identifier: Apache-2.0
import { href, routes } from "@/lib/router";
import { ContentPage, Section } from "./ContentPage";

const link = "text-link underline underline-offset-2";

export function HowToPage() {
  return (
    <ContentPage title="How to use GPF-SB" lead="Two ways to use it: as the framework stands, or adapted to your own institution.">
      <Section title="Framework User">
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Open <a className={link} href={href(routes.userDescribe)}>Framework User</a> and give the initiative a short, generic
            title. Do not enter confidential details. Or open a made-up example from Home.
          </li>
          <li>Answer the five risk questions about the initiative as it will run when live. The bars show your risk as you go, and the highest one sets the tier.</li>
          <li>Choose the main question: what the prototype must mainly find out.</li>
          <li>
            Read your result in three tabs: why this type, what you may use, and what happens next. The last tab is a path you
            can step through, from the request to going live.
          </li>
          <li>Choose What if? to change one answer and see the old and new advice side by side. Your own answers do not change.</li>
          <li>
            Open the <a className={link} href={href(routes.advice)}>Advice table</a> to see the advice for every main question and
            tier.
          </li>
          <li>Print the result as one page or save it as a PDF, or download the full record as Markdown or JSON. Nothing is kept after you close the page.</li>
        </ol>
      </Section>
      <Section title="Developer User">
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Open <a className={link} href={href(routes.developer)}>Developer User</a>. It starts from the GPF-SB defaults, or
            import your own framework.json.
          </li>
          <li>Edit the risk criteria, main questions, advice table and tier requirements. Each tab shows its problems as you type.</li>
          <li>Watch the box at the bottom. It says which of six made-up examples would get different advice because of your edits.</li>
          <li>Fix every error. Warnings are allowed.</li>
          <li>Choose Preview as Framework User to try your version, then return to Developer User from the top bar.</li>
          <li>Download framework.json and put it in your own copy of the repository as config/framework.json.</li>
        </ol>
        <p>Prototype types and approval steps (gates) are edited in the JSON file only.</p>
      </Section>
      <Section title="Keyboard">
        <p>
          Every screen works with the keyboard. Tab moves between controls, the arrow keys move between the options of one
          question and between the cells of the advice table, and Space or Enter chooses.
        </p>
      </Section>
    </ContentPage>
  );
}
