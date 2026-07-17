"use client";

import { motion } from "framer-motion";
import type { Assignment, Role } from "@/types";

const ROLE_UI: Record<
  Role,
  { emoji: string; label: string; colorVar: string }
> = {
  master: { emoji: "👑", label: "MASTER", colorVar: "--master" },
  insider: { emoji: "🕵️", label: "INSIDER", colorVar: "--insider" },
  commoner: { emoji: "🙂", label: "COMMONER", colorVar: "--commoner" },
};

/** ด้านหน้าการ์ด (หลังพลิก) แสดงบทบาท + คำลับ. */
export function RoleCard({ assignment }: { assignment: Assignment }) {
  const ui = ROLE_UI[assignment.role];
  const color = `hsl(var(${ui.colorVar}))`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.15 }}
      className="flex w-full flex-col items-center gap-6 text-center"
    >
      <motion.div
        initial={{ scale: 0.5, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.2 }}
        className="text-8xl drop-shadow-lg"
      >
        {ui.emoji}
      </motion.div>

      <div>
        <p
          className="text-4xl font-extrabold tracking-widest"
          style={{ color }}
        >
          {ui.label}
        </p>
      </div>

      <div className="mt-2 w-full">
        {assignment.role === "commoner" ? (
          <p className="text-lg text-muted">คุณไม่เห็นคำลับ</p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-widest text-muted">
              คำลับ
            </p>
            <div
              className="w-full break-words rounded-2xl border-2 px-6 py-5 text-center text-3xl font-bold leading-snug"
              style={{ borderColor: color, color }}
            >
              {assignment.word}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
