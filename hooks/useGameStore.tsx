"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { GameSession, Player } from "@/types";
import { assignRoles } from "@/lib/roles";

type StartArgs = {
  players: Player[];
  insiderCount: number;
  masterId: string | null;
  word: string;
};

type Ctx = {
  session: GameSession | null;
  start: (args: StartArgs) => void;
  clear: () => void;
};

const GameContext = createContext<Ctx | null>(null);

/**
 * เก็บ session (บทบาท + คำลับ) ใน memory เท่านั้น — ไม่ persist ลง storage
 * เพื่อความเป็นส่วนตัว. รีเฟรชหน้า = หายทันที.
 */
export function GameProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<GameSession | null>(null);

  const value = useMemo<Ctx>(
    () => ({
      session,
      start: ({ players, insiderCount, masterId, word }) => {
        const assignments = assignRoles(players, insiderCount, word, masterId);
        setSession({ assignments, word });
      },
      clear: () => setSession(null),
    }),
    [session],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameStore(): Ctx {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGameStore ต้องอยู่ใน GameProvider");
  return ctx;
}
