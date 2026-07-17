"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import { useGameStore } from "@/hooks/useGameStore";
import { useCountdown } from "@/hooks/useCountdown";
import { useSound } from "@/hooks/useSound";
import { useHaptics } from "@/hooks/useHaptics";
import { PageShell } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { TimerRing } from "@/components/play/TimerRing";
import { cn } from "@/lib/cn";

const PRESETS = [180, 300, 480]; // 3, 5, 8 นาที

export default function PlayPage() {
  const router = useRouter();
  const { session, clear } = useGameStore();
  const { play } = useSound();
  const { vibrate } = useHaptics();
  const [confirmEnd, setConfirmEnd] = useState(false);

  const { duration, remaining, state, start, pause, reset, setDuration } =
    useCountdown(PRESETS[1]!, () => {
      play("success");
      vibrate([80, 60, 80, 60, 160]);
    });

  useEffect(() => {
    if (!session) router.replace("/setup");
  }, [session, router]);

  if (!session) return null;

  const running = state === "running";
  const finished = state === "finished";
  const idle = state === "idle";

  function endGame() {
    clear();
    router.replace("/");
  }

  return (
    <PageShell>
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-bold">กำลังเล่น</h1>
        <p className="mt-1 text-sm text-muted">
          คุยกันหา Insider — หมดเวลาแล้วเฉลยกันเอง
        </p>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto py-2">
        <motion.div
          key={finished ? "fin" : "run"}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <TimerRing remaining={remaining} duration={duration} finished={finished} />
        </motion.div>

        {/* เลือกเวลา (เฉพาะตอนยังไม่เริ่ม) */}
        <AnimatePresence>
          {idle && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-2"
            >
              {PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    reset(sec);
                    play("tap");
                  }}
                  className={cn(
                    "rounded-full border px-5 py-2.5 text-sm font-medium transition-colors",
                    duration === sec
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-border text-muted hover:text-fg",
                  )}
                >
                  {sec / 60} นาที
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ควบคุมเวลา */}
        <div className="flex w-full flex-col gap-3">
          {!finished ? (
            <div className="flex gap-3">
              {running ? (
                <Button size="lg" className="flex-1" onClick={pause}>
                  <Pause className="h-5 w-5" /> หยุดชั่วคราว
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={() => {
                    start();
                    play("tap");
                  }}
                >
                  <Play className="h-5 w-5" /> {idle ? "เริ่มจับเวลา" : "เล่นต่อ"}
                </Button>
              )}
              {!idle && (
                <Button
                  variant="secondary"
                  size="lg"
                  aria-label="รีเซ็ตเวลา"
                  onClick={() => reset()}
                >
                  <RotateCcw className="h-5 w-5" />
                </Button>
              )}
            </div>
          ) : (
            <Button variant="secondary" size="lg" className="w-full" onClick={() => reset()}>
              <RotateCcw className="h-5 w-5" /> จับเวลาใหม่
            </Button>
          )}

          <Button
            variant="danger"
            size="lg"
            className="w-full"
            onClick={() => setConfirmEnd(true)}
          >
            <Flag className="h-5 w-5" /> จบเกม
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="จบเกมเลยไหม?"
        description="บทบาทและคำลับทั้งหมดจะถูกล้าง กลับไปหน้าแรก"
        confirmText="จบเกม"
        cancelText="เล่นต่อ"
        danger
        onConfirm={endGame}
        onCancel={() => setConfirmEnd(false)}
      />
    </PageShell>
  );
}
