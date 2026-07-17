"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Fingerprint } from "lucide-react";
import { useHaptics } from "@/hooks/useHaptics";
import { useSound } from "@/hooks/useSound";

const HOLD_MS = 1000;
const RADIUS = 116;
const STROKE = 8;
const CIRC = 2 * Math.PI * RADIUS;

type Props = {
  onComplete: () => void;
};

/** แตะค้าง 1 วินาที เพื่อเปิดการ์ด พร้อมวงกลมแสดงความคืบหน้า. */
export function HoldToReveal({ onComplete }: Props) {
  const { vibrate } = useHaptics();
  const { play } = useSound();
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const doneRef = useRef(false);

  const stop = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setHolding(false);
    if (!doneRef.current) setProgress(0);
  }, []);

  const tick = useCallback(
    (now: number) => {
      const elapsed = now - startRef.current;
      const p = Math.min(1, elapsed / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        doneRef.current = true;
        setHolding(false);
        play("flip");
        vibrate([15, 30, 60]);
        onComplete();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    },
    [onComplete, play, vibrate],
  );

  const begin = useCallback(() => {
    if (doneRef.current) return;
    play("tap");
    vibrate(10);
    setHolding(true);
    startRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }, [play, tick, vibrate]);

  useEffect(() => stop, [stop]);

  return (
    <div
      className="relative flex select-none items-center justify-center"
      style={{ width: (RADIUS + STROKE) * 2, height: (RADIUS + STROKE) * 2 }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg
        className="absolute -rotate-90"
        width={(RADIUS + STROKE) * 2}
        height={(RADIUS + STROKE) * 2}
      >
        <circle
          cx={RADIUS + STROKE}
          cy={RADIUS + STROKE}
          r={RADIUS}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={STROKE}
        />
        <circle
          cx={RADIUS + STROKE}
          cy={RADIUS + STROKE}
          r={RADIUS}
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
        />
      </svg>

      <motion.div
        animate={{ scale: holding ? 0.94 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex h-52 w-52 flex-col items-center justify-center gap-3 rounded-full bg-elevated/60 text-center"
      >
        <Fingerprint
          className={holding ? "h-14 w-14 text-accent" : "h-14 w-14 text-muted"}
        />
        <p className="px-6 text-sm font-medium text-muted">
          {holding ? "ค้างไว้…" : "แตะค้างเพื่อเปิดการ์ด"}
        </p>
      </motion.div>
    </div>
  );
}
