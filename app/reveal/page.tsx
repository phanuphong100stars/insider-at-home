"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/hooks/useGameStore";
import { PageShell } from "@/components/common/PageShell";
import { HandOffScreen } from "@/components/reveal/HandOffScreen";
import { PlayerReveal } from "@/components/reveal/PlayerReveal";
import { AllDoneScreen } from "@/components/reveal/AllDoneScreen";
import { displayName } from "@/hooks/usePlayers";

type Phase = "handoff" | "reveal" | "done";

export default function RevealPage() {
  const router = useRouter();
  const { session } = useGameStore();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("handoff");

  // ไม่มี session (เข้าตรง/รีเฟรช) → กลับไปตั้งค่า
  useEffect(() => {
    if (!session) router.replace("/setup");
  }, [session, router]);

  if (!session) return null;

  const { assignments } = session;
  const total = assignments.length;
  const current = assignments[index]!;
  const name = displayName(current.player, index);

  function handleRevealDone() {
    if (index + 1 >= total) {
      setPhase("done");
    } else {
      setIndex((i) => i + 1);
      setPhase("handoff");
    }
  }

  return (
    <PageShell>
      <AnimatePresence mode="wait">
        {phase === "done" ? (
          <motion.div
            key="done"
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <AllDoneScreen onStart={() => router.push("/play")} />
          </motion.div>
        ) : phase === "handoff" ? (
          <motion.div
            key={`handoff-${index}`}
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <HandOffScreen
              name={name}
              index={index}
              total={total}
              onReady={() => setPhase("reveal")}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`reveal-${index}`}
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3 }}
          >
            <PlayerReveal
              assignment={current}
              displayName={name}
              onDone={handleRevealDone}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
