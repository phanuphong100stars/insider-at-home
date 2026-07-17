import { describe, expect, it } from "vitest";
import { assignRoles } from "./roles";
import type { Player } from "@/types";

const players = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `ผู้เล่น ${i + 1}` }));

describe("assignRoles", () => {
  it("มี Master 1 คนเสมอ", () => {
    for (let n = 4; n <= 20; n++) {
      const a = assignRoles(players(n), 1, "แมว");
      expect(a.filter((x) => x.role === "master")).toHaveLength(1);
    }
  });

  it("Insider ตรงตามจำนวนที่กำหนด", () => {
    const a = assignRoles(players(10), 3, "แมว");
    expect(a.filter((x) => x.role === "insider")).toHaveLength(3);
    expect(a.filter((x) => x.role === "commoner")).toHaveLength(6);
  });

  it("masterId ที่ระบุ ได้เป็น Master จริง", () => {
    const p = players(6);
    const a = assignRoles(p, 1, "แมว", "p3");
    expect(a.find((x) => x.role === "master")!.player.id).toBe("p3");
  });

  it("Master/Insider เห็นคำ, Commoner ไม่เห็น", () => {
    const a = assignRoles(players(8), 2, "รถไฟ");
    for (const x of a) {
      if (x.role === "commoner") expect(x.word).toBeNull();
      else expect(x.word).toBe("รถไฟ");
    }
  });

  it("รักษาจำนวนผู้เล่นเดิม ไม่ตกหล่น", () => {
    const p = players(7);
    const a = assignRoles(p, 2, "แมว");
    expect(a.map((x) => x.player.id).sort()).toEqual(p.map((x) => x.id).sort());
  });

  it("ปฏิเสธ insiderCount เกินขอบเขต", () => {
    expect(() => assignRoles(players(4), 3, "แมว")).toThrow();
    expect(() => assignRoles(players(4), 0, "แมว")).toThrow();
  });
});
