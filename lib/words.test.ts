import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { flattenWords, pickWord } from "./words";
import type { WordData } from "@/types";

const data = JSON.parse(
  readFileSync(join(process.cwd(), "public/data/words-th.json"), "utf8"),
) as WordData;

describe("words-th.json", () => {
  it("มีคำประมาณ 1,000 (>= 900)", () => {
    expect(flattenWords(data).length).toBeGreaterThanOrEqual(900);
  });

  it("ไม่มีคำซ้ำเลย (Set size == length)", () => {
    const all: string[] = Object.values(data.categories).flat().map((w) => w.trim());
    expect(new Set(all).size).toBe(all.length);
  });

  it("ทุกคำเป็น string ไม่ว่าง", () => {
    for (const w of Object.values(data.categories).flat()) {
      expect(typeof w).toBe("string");
      expect(w.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("pickWord", () => {
  it("ไม่ออกคำที่ระบุใน avoid", () => {
    const all = flattenWords(data);
    const avoid = all[0]!;
    for (let i = 0; i < 200; i++) {
      expect(pickWord(data, avoid)).not.toBe(avoid);
    }
  });

  it("คำที่ออกมาอยู่ในคลังจริง", () => {
    const set = new Set(flattenWords(data));
    for (let i = 0; i < 100; i++) expect(set.has(pickWord(data))).toBe(true);
  });
});
