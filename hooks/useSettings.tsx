"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Settings } from "@/types";
import { loadJSON, saveJSON } from "@/lib/storage";

const KEY = "insider.settings";

const DEFAULTS: Settings = {
  animations: true,
  sound: true,
  haptics: true,
  theme: "dark",
  noRepeatWindow: 20,
};

type Ctx = {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  ready: boolean;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  // hydrate หลัง mount กัน SSR mismatch
  useEffect(() => {
    setSettings({ ...DEFAULTS, ...loadJSON<Partial<Settings>>(KEY, {}) });
    setReady(true);
  }, []);

  const setSetting = useCallback<Ctx["setSetting"]>((key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveJSON(KEY, next);
      return next;
    });
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSetting, ready }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings ต้องอยู่ใน SettingsProvider");
  return ctx;
}
