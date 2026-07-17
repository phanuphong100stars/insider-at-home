"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, EyeOff } from "lucide-react";
import type { Assignment } from "@/types";
import { useSettings } from "@/hooks/useSettings";
import { useSound } from "@/hooks/useSound";
import { Button } from "@/components/ui/button";
import { HoldToReveal } from "./HoldToReveal";
import { RoleCard } from "./RoleCard";

type Props = {
  assignment: Assignment;
  displayName: string;
  onDone: () => void;
};

/** เปิดดูบทบาทของผู้เล่นหนึ่งคน: แตะค้าง → พลิกการ์ด → ปุ่มดูเสร็จ. */
export function PlayerReveal({ assignment, displayName, onDone }: Props) {
  const { settings } = useSettings();
  const { play } = useSound();
  const [flipped, setFlipped] = useState(false);
  const animate = settings.animations;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8">
      <p className="text-lg font-medium text-muted">
        บทบาทของ <span className="text-fg">{displayName}</span>
      </p>

      <div
        className="relative h-96 w-[min(18rem,82vw)]"
        style={{ perspective: 1200 }}
      >
        <motion.div
          className="relative h-full w-full"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={
            animate
              ? { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* ด้านหลัง (คว่ำ) — แตะค้าง */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backfaceVisibility: "hidden" }}
          >
            {!flipped && <HoldToReveal onComplete={() => setFlipped(true)} />}
          </div>

          {/* ด้านหน้า — บทบาท */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
            }}
          >
            {flipped && <RoleCard assignment={assignment} />}
          </div>
        </motion.div>
      </div>

      <div className="min-h-[6rem] w-full">
        <AnimatePresence>
          {flipped && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  play("next");
                  onDone();
                }}
              >
                <Check className="h-5 w-5" /> ดูเรียบร้อยแล้ว
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
                <EyeOff className="h-3.5 w-3.5" />
                กดแล้วข้อมูลจะหาย ย้อนกลับมาดูไม่ได้
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
