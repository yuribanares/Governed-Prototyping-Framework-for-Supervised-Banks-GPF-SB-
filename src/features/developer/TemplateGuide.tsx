// SPDX-License-Identifier: Apache-2.0
import { app } from "@/content/app";

/** "Use this as your own template": the same steps as section 5 of the README. */
export function TemplateGuide() {
  return (
    <section aria-labelledby="template-h" className="rounded-[28px] bg-surface p-6 shadow-1">
      <h3 id="template-h" className="text-body-lg font-[540] text-ink">
        Use this as your own template
      </h3>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-body text-ink">
        <li>
          On GitHub, open{" "}
          <a className="text-link underline underline-offset-2" href={app.repoUrl} target="_blank" rel="noopener noreferrer">
            the GPF-SB repository
          </a>{" "}
          and choose <strong className="font-[540]">Use this template</strong>, then <strong className="font-[540]">Create a new repository</strong>.
        </li>
        <li>Edit the framework here, then choose Download framework.json.</li>
        <li>In your new repository, replace config/framework.json with the downloaded file and commit it.</li>
        <li>
          Prototype types and gates are edited in that file only. Run <code className="rounded bg-chip px-1">npm run validate-config</code> and{" "}
          <code className="rounded bg-chip px-1">npm test</code> to check it.
        </li>
        <li>Before publishing, list your private terms and run the sensitive-content scan (see docs/HOW_TO_FORK.md).</li>
        <li>Turn on GitHub Pages (Settings, Pages, Source: GitHub Actions) to publish your own copy.</li>
      </ol>
    </section>
  );
}
