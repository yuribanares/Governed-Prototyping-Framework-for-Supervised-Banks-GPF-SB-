// SPDX-License-Identifier: Apache-2.0
import { app } from "@/content/app";
import { defaultConfig } from "@/default-config";
import { versionLabel } from "@/engine";
import { ContentPage, Section } from "./ContentPage";

export function AboutPage() {
  const m = defaultConfig.metadata;
  return (
    <ContentPage
      title="About GPF-SB"
      lead="GPF-SB helps a bank choose the right kind of prototype for a new initiative, from how risky the initiative will be once live and what the prototype must find out."
    >
      <Section title="What it is">
        <p>
          The Governed Prototyping Framework for Supervised Banks sets a risk tier from five questions, advises a prototype type
          for the main question, states the data the prototype may use, and lists the check that applies at each approval step,
          from the prototype request to go-live.
        </p>
        <p>
          A bank can adapt it: its own risk criteria, main questions, advice and tier requirements are set in one file,
          config/framework.json, or in the Developer User screen.
        </p>
      </Section>
      <Section title="Draft status">
        <p>
          {versionLabel(app.version, defaultConfig)} Program version {app.version}. Framework content version {m.version}
          (unchanged since the proposal defence; it changes only through the governance process).
        </p>
        <p>
          Version 1.0 will be locked after expert acceptance. After that, the framework content changes only through the
          governance process, and every change gets a new version.
        </p>
      </Section>
      <Section title="As is, and no data">
        <p>
          The program is provided "as is", without warranties or conditions of any kind (Apache License 2.0, sections 7 and 8).
          Each adopting bank is responsible for its own review, approval and regulatory compliance.
        </p>
        <p>
          It stores and sends nothing. There is no server, login, cookie, browser storage or analytics. A record exists only as
          a file you download or print, and closing the page discards everything.
        </p>
        <p>The mapping of control points to BSP areas shows alignment with BSP expectations; it is not proof of compliance.</p>
      </Section>
      <Section title="Who made it">
        <p>
          GPF-SB was developed independently by the author as doctoral research at Batangas State University. It is not
          affiliated with, funded by or endorsed by any employer or financial institution, and it contains no data from any bank.
        </p>
        <p>
          Source code and licence:{" "}
          <a className="text-link underline underline-offset-2" href={app.repoUrl} target="_blank" rel="noopener noreferrer">
            GitHub repository
          </a>{" "}
          (Apache License 2.0).
        </p>
      </Section>
    </ContentPage>
  );
}
