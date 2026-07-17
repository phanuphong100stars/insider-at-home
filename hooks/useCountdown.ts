"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type State = "idle" | "running" | "paused" | "finished";

/** นับถอยหลัง (วินาที). ใช้ timestamp กันเวลาเพี้ยนตอนแท็บหลับ. */
export function useCountdown(initialSeconds: number, onFinish?: () => void) {
  const [duration, setDuration] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [state, setState] = useState<State>("idle");
  const endAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const clear = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  const loop = useCallback(() => {
    const left = Math.max(0, (endAtRef.current - performance.now()) / 1000);
    setRemaining(left);
    if (left <= 0) {
      clear();
      setState("finished");
      finishRef.current?.();
      return;
    }
    rafRef.current = requestAnimationFrame(loop);
  }, [clear]);

  const start = useCallback(() => {
    endAtRef.current = performance.now() + remaining * 1000;
    setState("running");
    clear();
    rafRef.current = requestAnimationFrame(loop);
  }, [remaining, loop, clear]);

  const pause = useCallback(() => {
    clear();
    setState("paused");
  }, [clear]);

  const reset = useCallback(
    (seconds?: number) => {
      clear();
      const d = seconds ?? duration;
      setDuration(d);
      setRemaining(d);
      setState("idle");
    },
    [clear, duration],
  );

  useEffect(() => clear, [clear]);

  return { duration, remaining, state, start, pause, reset, setDuration };
}
