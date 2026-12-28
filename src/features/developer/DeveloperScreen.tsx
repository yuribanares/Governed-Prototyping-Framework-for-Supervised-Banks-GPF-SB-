// SPDX-License-Identifier: Apache-2.0
import { useId, useRef, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Download, Play, RotateCcw, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { defaultConfig } from "@/default-config";
import { configToJson, MAX_CONFIG_BYTES, parseConfigText, validateConfig, type Framework, type IssueArea } from "@/engine";
import { downloadText } from "@/lib/download";
import { navigate, routes } from "@/lib/router";
import { cn } from "@/lib/utils";
import { useDeveloper } from "@/state/developer-context";
import { useFramework } from "@/state/framework-context";
import { AdviceTab } from "./AdviceTab";
import { CriteriaTab } from "./CriteriaTab";
import { EditEffect } from "./EditEffect";
import { ExportTab } from "./ExportTab";
import { IssueBadge } from "./parts";
import { QuestionsTab } from "./QuestionsTab";
import { TiersTab } from "./TiersTab";

const TABS: { value: string; label: string; area: IssueArea; Panel: () => React.JSX.Element }[] = [
  { value: "criteria", label: "Risk criteria", area: "criteria", Panel: CriteriaTab },
  { value: "questions", label: "Main questions", area: "questions", Panel: QuestionsTab },
  { value: "advice", label: "Advice table", area: "advice", Panel: AdviceTab },
  { value: "tiers", label: "Tier requirements", area: "tiers", Panel: TiersTab },
  { value: "export", label: "Preview and export", area: "other", Panel: ExportTab },
];

/** Developer User: set your institution's own criteria, questions, advice and tier requirements. */
export function DeveloperScreen() {
  const dev = useDeveloper();
  const { startPreview } = useFramework();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importProblem, setImportProblem] = useState<{ name: string; errors: string[] } | null>(null);
  const blockedId = useId();
  const blocked = dev.errors.length > 0;

  const onImport = async (file: File) => {
    if (file.size > MAX_CONFIG_BYTES) {
      setImportProblem({ name: file.name, errors: ["The file is larger than 1 MB."] });
      return;
    }
    const parsed = parseConfigText(await file.text());
    let errors: string[] = parsed.error ? [parsed.error] : validateConfig(parsed.cfg).errors;
    const cfg = parsed.cfg as Framework | undefined;
    if (!errors.length && cfg && cfg.levels.length !== 3) {
      errors = [`This screen edits frameworks with exactly three levels; this file has ${cfg.levels.length}. Edit it in the JSON file instead.`];
    }
    if (errors.length || !cfg) {
      setImportProblem({ name: file.name, errors });
      return;
    }
    if (dev.dirty && !window.confirm("Replace your unsaved edits with the imported file?")) return;
    setImportProblem(null);
    dev.replace(cfg, file.name);
  };

  const download = () => {
    downloadText("framework.json", configToJson(dev.draft), "application/json");
    dev.markSaved();
  };

  const reset = () => {
    if (dev.dirty && !window.confirm("Reset to the GPF-SB defaults? Your unsaved edits will be lost.")) return;
    setImportProblem(null);
    dev.replace(defaultConfig, "GPF-SB defaults");
  };

  const preview = () => {
    startPreview(dev.draft);
    navigate(routes.userDescribe);
  };

  return (
    <main id="main" className="mx-auto w-full max-w-[1088px] flex-1 px-4 pb-10 pt-4 sm:px-8 lg:pt-6">
      <header className="rounded-[32px] bg-surface px-5 py-7 shadow-2 sm:px-10 sm:py-9">
        <h1 tabIndex={-1} data-autofocus className="text-display text-ink outline-none max-sm:text-[30px] max-sm:leading-[38px]">
          Adapt the framework
        </h1>
        <p className="mt-2 max-w-[64ch] text-body-lg text-ink-muted">
          Set your institution's own risk criteria, main questions, advice and tier requirements. Edits stay in this page until you
          download them; nothing is saved or sent.
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-label text-ink-muted">
          <span className="rounded-full bg-chip px-3 py-1.5">Working on: {dev.sourceName}</span>
          {dev.dirty && <span className="rounded-full bg-warn-wash px-3 py-1.5 text-warn">Edits not downloaded yet</span>}
          <span className={cn("rounded-full px-3 py-1.5", blocked ? "bg-error-wash text-error" : "bg-selected text-link")}>
            {dev.errors.length} {dev.errors.length === 1 ? "error" : "errors"}, {dev.warnings.length} {dev.warnings.length === 1 ? "warning" : "warnings"}
          </span>
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={preview} disabled={blocked} aria-describedby={blocked ? blockedId : undefined}>
            <Play aria-hidden="true" />
            Preview as Framework User
          </Button>
          <Button variant="chip" onClick={download} disabled={blocked} aria-describedby={blocked ? blockedId : undefined}>
            <Download aria-hidden="true" />
            Download framework.json
          </Button>
          <Button variant="chip" onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" />
            Import framework.json
          </Button>
          <Button variant="chip" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Reset to the GPF-SB defaults
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose a framework.json file to import"
            data-testid="import-input"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void onImport(f);
            }}
          />
        </div>
        {blocked && (
          <p id={blockedId} className="mt-3 text-label text-error">
            Fix the errors before you preview or download. See Preview and export for the full list.
          </p>
        )}
      </header>

      {importProblem && (
        <div role="alert" className="mt-4 rounded-[28px] bg-error-wash px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <p className="text-body-lg font-[540] text-error">
              {importProblem.name} was not imported. It has {importProblem.errors.length} {importProblem.errors.length === 1 ? "problem" : "problems"}:
            </p>
            <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full text-error hover:bg-white/60" aria-label="Dismiss" onClick={() => setImportProblem(null)}>
              <X className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-body text-ink">
            {importProblem.errors.slice(0, 30).map((e) => (
              <li key={e}>{e}</li>
            ))}
            {importProblem.errors.length > 30 && <li>and {importProblem.errors.length - 30} more.</li>}
          </ul>
          <p className="mt-2 text-label text-ink-muted">Your current work was not changed.</p>
        </div>
      )}

      <Tabs.Root value={dev.tab} onValueChange={dev.setTab} className="mt-6">
        <Tabs.List aria-label="Parts of the framework" className="relative -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {TABS.map((t) => (
            <Tabs.Trigger
              key={t.value}
              value={t.value}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-button text-ink-muted transition-colors duration-150 hover:bg-chip data-[state=active]:bg-selected data-[state=active]:text-link data-[state=active]:shadow-[inset_0_0_0_1.5px_var(--color-ring-green)]"
            >
              {t.label}
              <IssueBadge issues={dev.issues.filter((i) => i.area === t.area)} />
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {TABS.map(({ value, Panel }) => (
          <Tabs.Content key={value} value={value} className="mt-5 rounded-[28px] focus-visible:outline-offset-4">
            <Panel />
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <EditEffect />
    </main>
  );
}
