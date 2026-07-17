"use client";

import { useCallback, useEffect, useState } from "react";
import type { Player } from "@/types";
import { MAX_PLAYERS } from "@/types";
import { loadJSON, saveJSON } from "@/lib/storage";
import { uid } from "@/lib/id";
import { shuffle } from "@/lib/shuffle";

const KEY = "insider.players";

const makeDefault = (): Player[] =>
  Array.from({ length: 4 }, () => ({ id: uid(), name: "" }));

/** ชื่อที่แสดง: ถ้าเว้นว่าง ใช้ "ผู้เล่น {ลำดับ}". */
export function displayName(player: Player, index: number): string {
  const trimmed = player.name.trim();
  return trimmed || `ผู้เล่น ${index + 1}`;
}

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>(makeDefault);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = loadJSON<Player[]>(KEY, []);
    if (saved.length >= 1) setPlayers(saved);
    setReady(true);
  }, []);

  const persist = useCallback((next: Player[]) => {
    setPlayers(next);
    saveJSON(KEY, next);
  }, []);

  const add = useCallback(() => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev;
      const next = [...prev, { id: uid(), name: "" }];
      saveJSON(KEY, next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setPlayers((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveJSON(KEY, next);
      return next;
    });
  }, []);

  const rename = useCallback((id: string, name: string) => {
    setPlayers((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, name } : p));
      saveJSON(KEY, next);
      return next;
    });
  }, []);

  const reorder = useCallback((next: Player[]) => persist(next), [persist]);

  const shuffleOrder = useCallback(() => {
    setPlayers((prev) => {
      const next = shuffle(prev);
      saveJSON(KEY, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => persist(makeDefault()), [persist]);

  return {
    players,
    ready,
    add,
    remove,
    rename,
    reorder,
    shuffleOrder,
    reset,
  };
}
