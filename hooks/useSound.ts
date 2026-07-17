"use client";

import { useCallback, useRef } from "react";
import { useSettings } from "./useSettings";

type SoundName = "tap" | "flip" | "success" | "next" | "start" | "shuffle";

/** เสียงเอฟเฟกต์สังเคราะห์ด้วย Web Audio (ไม่มีไฟล์ asset). */
export function useSound() {
  const { settings } = useSettings();
  const ctxRef = useRef<AudioContext | null>(null);

  const ctx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    if (!ctxRef.current) ctxRef.current = new AC();
    return ctxRef.current;
  }, []);

  const tone = useCallback(
    (freq: number, dur: number, type: OscillatorType, delay = 0, gain = 0.12) => {
      const ac = ctx();
      if (!ac) return;
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    [ctx],
  );

  const play = useCallback(
    (name: SoundName) => {
      if (!settings.sound) return;
      const ac = ctx();
      if (ac?.state === "suspended") void ac.resume();
      switch (name) {
        case "tap":
          tone(440, 0.08, "sine", 0, 0.08);
          break;
        case "flip":
          tone(320, 0.12, "triangle");
          tone(520, 0.14, "triangle", 0.06);
          break;
        case "next":
          tone(600, 0.1, "sine");
          break;
        case "shuffle":
          tone(300, 0.06, "square", 0, 0.06);
          tone(420, 0.06, "square", 0.05, 0.06);
          tone(540, 0.06, "square", 0.1, 0.06);
          break;
        case "success":
          tone(523, 0.14, "sine");
          tone(659, 0.14, "sine", 0.1);
          tone(784, 0.22, "sine", 0.2);
          break;
        case "start":
          tone(523, 0.12, "triangle");
          tone(659, 0.12, "triangle", 0.1);
          tone(784, 0.12, "triangle", 0.2);
          tone(1046, 0.3, "triangle", 0.3);
          break;
      }
    },
    [ctx, settings.sound, tone],
  );

  return { play };
}
