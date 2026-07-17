"use client";

import { AnimatePresence, Reorder, motion } from "framer-motion";
import { GripVertical, X } from "lucide-react";
import type { Player } from "@/types";
import { MIN_PLAYERS } from "@/types";
import { displayName } from "@/hooks/usePlayers";
import { Input } from "@/components/ui/input";

type Props = {
  players: Player[];
  animate: boolean;
  onReorder: (next: Player[]) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
};

export function PlayerList({
  players,
  animate,
  onReorder,
  onRename,
  onRemove,
}: Props) {
  const canRemove = players.length > MIN_PLAYERS;

  return (
    <Reorder.Group
      axis="y"
      values={players}
      onReorder={onReorder}
      className="space-y-2.5"
    >
      <AnimatePresence initial={false}>
        {players.map((player, index) => (
          <Reorder.Item
            key={player.id}
            value={player}
            initial={animate ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animate ? { opacity: 0, height: 0, marginTop: 0 } : undefined}
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
            whileDrag={{ scale: 1.03, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}
            className="glass flex items-center gap-2 rounded-2xl p-2 pr-3"
          >
            <motion.span
              className="flex h-11 w-9 cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
              aria-hidden
            >
              <GripVertical className="h-5 w-5" />
            </motion.span>
            <Input
              value={player.name}
              maxLength={20}
              placeholder={displayName(player, index)}
              onChange={(e) => onRename(player.id, e.target.value)}
              className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 focus:ring-0"
            />
            <button
              type="button"
              aria-label="ลบผู้เล่น"
              disabled={!canRemove}
              onClick={() => onRemove(player.id)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-insider/15 hover:text-insider disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </Reorder.Item>
        ))}
      </AnimatePresence>
    </Reorder.Group>
  );
}
