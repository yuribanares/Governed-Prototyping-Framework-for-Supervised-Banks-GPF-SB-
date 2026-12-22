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
            title. Do not enter confidential details.
          </li>
          <li>Answer the five risk questions about the initiative as it will run when live. The tier panel updates as you go.</li>
          <li>Choose the main question: what the prototype must mainly find out.</li>
          <li>
            Read your result: the advised prototype type, any allowed alternative, the data it may use, what the tier requires,
            and the next steps at each approval step.
          </li>
          <li>Download the record as Markdown or JSON, or print it or save it as a PDF. Nothing is kept after you close the page.</li>
        </ol>
      </Section>
      <Section title="Developer User">
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Open <a className={link} href={href(routes.developer)}>Developer User</a>. It starts from the GPF-SB defaults, or
            import your own framework.json.
          </li>
          <li>Edit the risk criteria, main questions, advice table and tier requirements. Each tab shows its problems as you type.</li>
          <li>Fix every error. Warnings are allowed.</li>
          <li>Choose Preview as Framework User to try your version, then return to Developer User from the top bar.</li>
          <li>Download framework.json and put it in your own copy of the repository as config/framework.json.</li>
        </ol>
        <p>Prototype types and approval steps (gates) are edited in the JSON file only.</p>
      </Section>
      <Section title="Keyboard">
        <p>
          Every screen works with the keyboard. Tab moves between controls, the arrow keys move between the options of one
          question, and Space or Enter chooses.
        </p>
      </Section>
    </ContentPage>
  );
}
