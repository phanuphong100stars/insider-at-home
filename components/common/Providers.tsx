"use client";

import type { ReactNode } from "react";
import { SettingsProvider } from "@/hooks/useSettings";
import { GameProvider } from "@/hooks/useGameStore";
import { ThemeController } from "./ThemeController";
import { ServiceWorker } from "./ServiceWorker";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <GameProvider>
        <ThemeController />
        <ServiceWorker />
        {children}
      </GameProvider>
    </SettingsProvider>
  );
}
