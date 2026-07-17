"use client";

import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AllDoneScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
        className="text-7xl"
      >
        ✅
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        <h1 className="text-3xl font-bold">ทุกคนได้รับบทบาทแล้ว</h1>
        <div className="space-y-1 text-muted">
          <p>นำโทรศัพท์วางไว้ตรงกลาง</p>
          <p>เริ่มพูดคุยและเล่นเกมได้เลย</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full"
      >
        <Button size="lg" className="w-full" onClick={onStart}>
          <PartyPopper className="h-5 w-5" /> เริ่มเกม
        </Button>
      </motion.div>
    </div>
  );
}
