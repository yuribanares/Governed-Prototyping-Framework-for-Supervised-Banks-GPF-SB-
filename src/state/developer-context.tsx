// SPDX-License-Identifier: Apache-2.0
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultConfig } from "@/default-config";
import { lintConfig, makeId, renameCriterionId, renameMainQuestionId, type Framework, type Issue } from "@/engine";

/**
 * The Developer User's working copy of the framework. Memory only: no browser
 * storage, cookies or network. A warning is shown before the page is left
 * while there are edits that have not been downloaded.
 */
interface DeveloperState {
  draft: Framework;
  /** What the current edits started from: the defaults or the imported file. */
  base: Framework;
  update: (fn: (cfg: Framework) => Framework) => void;
  /** Replace the working copy (import or reset) and mark it as saved. */
  replace: (cfg: Framework, sourceName: string) => void;
  markSaved: () => void;
  dirty: boolean;
  sourceName: string;
  issues: Issue[];
  errors: Issue[];
  warnings: Issue[];
  tab: string;
  setTab: (tab: string) => void;
  /** Ids of items added in this session; their id follows their name until download. */
  autoIds: Set<string>;
  trackNew: (id: string) => void;
  /** After a rename of a new item, make its id match the name. */
  syncId: (kind: "criterion" | "question", id: string, label: string) => void;
}

const Ctx = createContext<DeveloperState | null>(null);

export function DeveloperProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Framework>(() => structuredClone(defaultConfig));
  const [base, setBase] = useState<Framework>(defaultConfig);
  const [saved, setSaved] = useState<string>(() => JSON.stringify(defaultConfig));
  const [sourceName, setSourceName] = useState("GPF-SB defaults");
  const [tab, setTab] = useState("criteria");
  const [autoIds, setAutoIds] = useState<Set<string>>(new Set());
  const dirty = JSON.stringify(draft) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const value = useMemo<DeveloperState>(() => {
    const issues = lintConfig(draft, defaultConfig);
    return {
      draft,
      base,
      update: (fn) => setDraft((d) => fn(d)),
      replace: (cfg, name) => {
        setAutoIds(new Set());
        setDraft(structuredClone(cfg));
        setBase(structuredClone(cfg));
        setSaved(JSON.stringify(cfg));
        setSourceName(name);
      },
      markSaved: () => {
        setSaved(JSON.stringify(draft));
        setAutoIds(new Set());
      },
      dirty,
      sourceName,
      issues,
      errors: issues.filter((i) => i.severity === "error"),
      warnings: issues.filter((i) => i.severity === "warning"),
      tab,
      setTab,
      autoIds,
      trackNew: (id) => setAutoIds((s) => new Set([...s, id])),
      syncId: (kind, id, label) => {
        if (!autoIds.has(id)) return;
        const taken = (kind === "criterion" ? draft.criteria.map((c) => c.id) : draft.mainQuestions.map((q) => q.id)).filter((x) => x !== id);
        const to = makeId(label.trim() || (kind === "criterion" ? "New criterion" : "New main question"), taken, kind);
        if (to === id) return;
        setDraft((d) => (kind === "criterion" ? renameCriterionId(d, id, to) : renameMainQuestionId(d, id, to)));
        setAutoIds((s) => new Set([...[...s].filter((x) => x !== id), to]));
      },
    };
  }, [draft, base, dirty, sourceName, tab, autoIds]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDeveloper(): DeveloperState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDeveloper must be used inside <DeveloperProvider>");
  return v;
}
