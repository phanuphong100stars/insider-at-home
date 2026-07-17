"use client";

import { motion } from "framer-motion";
import { ArrowRight, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  name: string;
  index: number;
  total: number;
  onReady: () => void;
};

/** หน้าจอส่งต่อ: "ส่งโทรศัพท์ให้ {ชื่อ}". */
export function HandOffScreen({ name, index, total, onReady }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className="flex h-28 w-28 items-center justify-center rounded-full bg-accent/15"
      >
        <Smartphone className="h-14 w-14 text-accent" />
      </motion.div>

      <div className="space-y-2">
        <p className="text-sm uppercase tracking-widest text-muted">
          คนที่ {index + 1} / {total}
        </p>
        <motion.h1
          key={name}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="break-words text-3xl font-bold"
        >
          ส่งโทรศัพท์ให้ <span className="text-accent">{name}</span>
        </motion.h1>
        <p className="text-muted">อย่าให้คนอื่นเห็นหน้าจอนะ</p>
      </div>

      <Button size="lg" className="w-full" onClick={onReady}>
        <span className="min-w-0 truncate">ฉันคือ {name}</span>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </Button>
    </div>
  );
}
