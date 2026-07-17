import type { Assignment, Player, Role } from "@/types";
import { shuffle } from "./shuffle";

/**
 * แจกบทบาท: Master 1 คน, Insider = insiderCount, ที่เหลือ Commoner.
 * Master + Insider เห็นคำลับ; Commoner ได้ word = null.
 *
 * @param masterId ถ้าระบุ ผู้เล่นคนนั้นเป็น Master; ถ้า null สุ่ม.
 */
export function assignRoles(
  players: readonly Player[],
  insiderCount: number,
  word: string,
  masterId: string | null = null,
): Assignment[] {
  if (players.length < 2) {
    throw new Error("ต้องมีผู้เล่นอย่างน้อย 2 คน");
  }
  const maxInsiders = players.length - 2; // เหลือ Master + Commoner อย่างน้อย 1
  if (insiderCount < 1 || insiderCount > Math.max(1, maxInsiders)) {
    throw new Error(`insiderCount ต้องอยู่ระหว่าง 1 ถึง ${maxInsiders}`);
  }

  const master =
    (masterId && players.find((p) => p.id === masterId)) ||
    shuffle(players)[0]!;

  const rest = players.filter((p) => p.id !== master.id);
  const insiderIds = new Set(
    shuffle(rest)
      .slice(0, insiderCount)
      .map((p) => p.id),
  );

  return players.map((p): Assignment => {
    const role: Role =
      p.id === master.id
        ? "master"
        : insiderIds.has(p.id)
          ? "insider"
          : "commoner";
    return { player: p, role, word: role === "commoner" ? null : word };
  });
}
