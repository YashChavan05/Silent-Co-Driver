import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "scd-demo-mode";

type DemoCtx = {
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  resetDemo: () => void;
};

const DemoContext = createContext<DemoCtx>({
  demoMode: true,
  setDemoMode: () => {},
  resetDemo: () => {},
});

export function DemoProvider({ children }: { children: ReactNode }) {
  const [demoMode, setDemoModeState] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) setDemoModeState(stored === "true");
  }, []);

  const setDemoMode = (v: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(v));
    setDemoModeState(v);
  };

  const resetDemo = () => setDemoMode(true);

  return (
    <DemoContext.Provider value={{ demoMode, setDemoMode, resetDemo }}>
      {children}
    </DemoContext.Provider>
  );
}

export const useDemoMode = () => useContext(DemoContext);
