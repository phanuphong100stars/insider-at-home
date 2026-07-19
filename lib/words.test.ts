import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { flattenWords, pickWord } from "./words";
import { hashWord } from "./wordHistory";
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
  it("ไม่ออกคำที่อยู่ใน exclude (hash set)", () => {
    const all = flattenWords(data);
    const banned = all.slice(0, 20);
    const exclude = new Set(banned.map(hashWord));
    for (let i = 0; i < 300; i++) {
      expect(banned).not.toContain(pickWord(data, exclude));
    }
  });

  it("คำที่ออกมาอยู่ในคลังจริง", () => {
    const set = new Set(flattenWords(data));
    for (let i = 0; i < 100; i++) expect(set.has(pickWord(data))).toBe(true);
  });

  it("exclude ครอบทั้ง pool → ยัง return คำ ไม่ค้าง (fallback)", () => {
    const all = flattenWords(data);
    const exclude = new Set(all.map(hashWord));
    const w = pickWord(data, exclude);
    expect(typeof w).toBe("string");
    expect(w.length).toBeGreaterThan(0);
  });

  it("เล่นติดกัน N รอบ record ทุกครั้ง → ไม่ซ้ำใน window", () => {
    const N = 15;
    const used: string[] = [];
    for (let i = 0; i < N; i++) {
      const exclude = new Set(used.slice(-N).map(hashWord));
      const w = pickWord(data, exclude);
      expect(used.slice(-N)).not.toContain(w);
      used.push(w);
    }
  });
});
