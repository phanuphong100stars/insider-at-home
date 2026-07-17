"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";

/** ห่อหน้าเพจ: จัดกลาง, safe-area, fade+slide เข้า. */
export function PageShell({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const animate = settings.animations;

  return (
    <motion.main
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-[max(1.5rem,env(safe-area-inset-top))]"
    >
      {children}
    </motion.main>
  );
}
