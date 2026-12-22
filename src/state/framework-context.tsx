// SPDX-License-Identifier: Apache-2.0
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { defaultConfig } from "@/default-config";
import type { Framework } from "@/engine";

/**
 * The framework the Framework User wizard runs on: the built-in one, or the
 * Developer User's edited copy while "Preview as Framework User" is on.
 */
interface FrameworkState {
  config: Framework;
  preview: boolean;
  startPreview: (cfg: Framework) => void;
  endPreview: () => void;
}

const Ctx = createContext<FrameworkState | null>(null);

export function FrameworkProvider({ children }: { children: ReactNode }) {
  const [previewCfg, setPreviewCfg] = useState<Framework | null>(null);
  const value = useMemo<FrameworkState>(
    () => ({
      config: previewCfg ?? defaultConfig,
      preview: previewCfg !== null,
      startPreview: (cfg) => setPreviewCfg(structuredClone(cfg)),
      endPreview: () => setPreviewCfg(null),
    }),
    [previewCfg],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFramework(): FrameworkState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFramework must be used inside <FrameworkProvider>");
  return v;
}
