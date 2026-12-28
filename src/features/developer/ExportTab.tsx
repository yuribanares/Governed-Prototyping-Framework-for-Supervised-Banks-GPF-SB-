// SPDX-License-Identifier: Apache-2.0
import { CircleCheck } from "lucide-react";
import { TextField } from "@/components/form/fields";
import { updateMetadata, type IssueArea } from "@/engine";
import { useDeveloper } from "@/state/developer-context";
import { IssueLine, TabIntro } from "./parts";
import { TemplateGuide } from "./TemplateGuide";

const TAB_OF: Record<IssueArea, string> = { criteria: "criteria", questions: "questions", advice: "advice", tiers: "tiers", other: "export" };

export function ExportTab() {
  const { draft, update, issues, errors, warnings, setTab } = useDeveloper();
  const bad = (path: string) => issues.some((i) => i.severity === "error" && i.path === path);
  return (
    <div className="space-y-4">
      <TabIntro>Name your version, check it, try it as a Framework User, then download framework.json.</TabIntro>

      <section aria-labelledby="meta-h" className="rounded-[28px] bg-surface p-5 shadow-1 sm:p-6">
        <h3 id="meta-h" className="text-body-lg font-[540] text-ink">
          About this version
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id="meta-name" label="Name" value={draft.metadata.name} aria-invalid={bad("metadata.name")} onChange={(e) => update((d) => updateMetadata(d, { name: e.target.value }))} />
          <TextField id="meta-short" label="Short name" value={draft.metadata.shortName} aria-invalid={bad("metadata.shortName")} onChange={(e) => update((d) => updateMetadata(d, { shortName: e.target.value }))} />
          <TextField id="meta-version" label="Version" hint="A semantic version, for example 1.0.0" value={draft.metadata.version} aria-invalid={bad("metadata.version")} onChange={(e) => update((d) => updateMetadata(d, { version: e.target.value }))} />
          <TextField id="meta-status" label="Status" hint="Shown with every record" value={draft.metadata.status} aria-invalid={bad("metadata.status")} onChange={(e) => update((d) => updateMetadata(d, { status: e.target.value }))} />
        </div>
      </section>

      <section aria-labelledby="issues-h" className="rounded-[28px] bg-surface p-5 shadow-1 sm:p-6">
        <h3 id="issues-h" className="text-body-lg font-[540] text-ink">
          Checks
        </h3>
        {issues.length === 0 ? (
          <p className="mt-2 flex items-center gap-2 text-body text-link">
            <CircleCheck className="size-4" aria-hidden="true" />
            No problems found. You can preview and download.
          </p>
        ) : (
          <>
            <p className="mt-1 text-body text-ink-muted">
              {errors.length} {errors.length === 1 ? "error" : "errors"} and {warnings.length} {warnings.length === 1 ? "warning" : "warnings"}.{" "}
              {errors.length ? "Errors block preview and download; warnings do not." : "Warnings do not block download."}
            </p>
            <ul className="mt-3 space-y-2">
              {issues.map((i) => (
                <li key={i.severity + i.path + i.message} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 rounded-[16px] bg-canvas px-4 py-3">
                  <IssueLine issue={i} />
                  {TAB_OF[i.area] !== "export" && (
                    <button type="button" className="min-h-11 text-button text-link underline-offset-2 hover:underline" onClick={() => setTab(TAB_OF[i.area])}>
                      Go to {i.area === "questions" ? "main questions" : i.area === "tiers" ? "tier requirements" : i.area === "advice" ? "advice table" : "risk criteria"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <TemplateGuide />
    </div>
  );
}
