"use client";

import { useCallback } from "react";
import { useSettings } from "./useSettings";

/** การสั่น (guard ก่อนใช้ — บางอุปกรณ์/เบราว์เซอร์ไม่รองรับ). */
export function useHaptics() {
  const { settings } = useSettings();

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (!settings.haptics) return;
      if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
      try {
        navigator.vibrate(pattern);
      } catch {
        /* ignore */
      }
    },
    [settings.haptics],
  );

  return { vibrate };
}
