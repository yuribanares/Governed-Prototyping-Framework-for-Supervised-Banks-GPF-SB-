import { createContext, useContext, useEffect, type ReactNode } from "react";

/** Lets the active view tune the glow behind the task (0 = resting, 1 to 3 = tier). */
const GlowContext = createContext<(level: number) => void>(() => {});

export function GlowProvider({ children, onChange }: { children: ReactNode; onChange: (level: number) => void }) {
  return <GlowContext.Provider value={onChange}>{children}</GlowContext.Provider>;
}

export function useGlowLevel(level: number) {
  const set = useContext(GlowContext);
  useEffect(() => {
    set(level);
    return () => set(0);
  }, [level, set]);
}

