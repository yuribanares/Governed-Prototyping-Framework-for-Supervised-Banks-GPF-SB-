// SPDX-License-Identifier: Apache-2.0
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Answers, Initiative } from "@/engine";
import type { Example } from "@/content/examples";
import { useFramework } from "./framework-context";

/**
 * Framework User answers. In memory only: the program stores and sends
 * nothing, so there is deliberately no browser storage here.
 */
interface WizardState {
  initiative: Initiative;
  setInitiative: (patch: Partial<Initiative>) => void;
  risk: Answers;
  setRisk: (criterionId: string, level: number) => void;
  mainQuestion: string | null;
  setMainQuestion: (id: string) => void;
  createdAt: string | null;
  setCreatedAt: (iso: string) => void;
  /** True when the user has typed or chosen anything. */
  started: boolean;
  /** Fill every step with a made-up example. */
  loadExample: (ex: Example) => void;
  reset: () => void;
}

const empty: Initiative = { title: "", description: "", kind: "" };
const Ctx = createContext<WizardState | null>(null);

export function WizardProvider({ children }: { children: ReactNode }) {
  const { config } = useFramework();
  const [initiative, setInit] = useState<Initiative>(empty);
  const [risk, setRiskState] = useState<Answers>({});
  const [mainQuestion, setMainQuestion] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  // A different framework (preview on or off) starts a fresh assessment.
  useEffect(() => {
    setInit(empty);
    setRiskState({});
    setMainQuestion(null);
    setCreatedAt(null);
  }, [config]);

  const value = useMemo<WizardState>(
    () => ({
      initiative,
      setInitiative: (patch) => setInit((p) => ({ ...p, ...patch })),
      risk,
      setRisk: (id, level) => setRiskState((p) => ({ ...p, [id]: level })),
      mainQuestion,
      setMainQuestion,
      createdAt,
      setCreatedAt,
      started: Boolean(initiative.title || initiative.description || initiative.kind || mainQuestion || Object.keys(risk).length),
      loadExample: (ex) => {
        setInit({ title: ex.title, description: ex.description, kind: "" });
        setRiskState({ ...ex.answers });
        setMainQuestion(ex.mainQuestion);
        setCreatedAt(null);
      },
      reset: () => {
        setInit(empty);
        setRiskState({});
        setMainQuestion(null);
        setCreatedAt(null);
      },
    }),
    [initiative, risk, mainQuestion, createdAt],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWizard(): WizardState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWizard must be used inside <WizardProvider>");
  return v;
}
