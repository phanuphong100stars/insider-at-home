"use client";

import { useEffect } from "react";
import { useSettings } from "@/hooks/useSettings";

/** ผูก settings.theme กับ class บน <html>. Dark เป็น default. */
export function ThemeController() {
  const { settings, ready } = useSettings();

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.toggle("light", settings.theme === "light");
    root.classList.toggle("dark", settings.theme === "dark");
  }, [settings.theme, ready]);

  return null;
}
