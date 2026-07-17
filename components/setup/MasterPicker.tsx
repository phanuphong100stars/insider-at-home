"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { MasterMode, Player } from "@/types";
import { displayName } from "@/hooks/usePlayers";
import { cn } from "@/lib/cn";
import { SegmentedControl } from "@/components/ui/segmented";

type Props = {
  mode: MasterMode;
  masterId: string | null;
  players: Player[];
  onModeChange: (m: MasterMode) => void;
  onSelect: (id: string) => void;
};

export function MasterPicker({
  mode,
  masterId,
  players,
  onModeChange,
  onSelect,
}: Props) {
  return (
    <div className="space-y-3">
      <SegmentedControl
        value={mode}
        onChange={(v) => onModeChange(v as MasterMode)}
        options={[
          { value: "random", label: "สุ่ม Master" },
          { value: "manual", label: "เลือกเอง" },
        ]}
      />
      <AnimatePresence initial={false}>
        {mode === "manual" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 overflow-hidden"
          >
            {players.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  p.id === masterId
                    ? "border-master bg-master/15 text-master"
                    : "border-border text-muted hover:text-fg",
                )}
              >
                {displayName(p, i)}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
