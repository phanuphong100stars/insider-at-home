import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearHistory, hashWord, loadRecent, recordWord } from "./wordHistory";

// storage.ts ใช้ window.localStorage — stub window ให้ node test ทำงาน
beforeEach(() => {
  const store = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    },
  };
});
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("hashWord", () => {
  it("deterministic — input เดิม hash เดิม", () => {
    expect(hashWord("แมว")).toBe(hashWord("แมว"));
  });

  it("คำต่างกัน hash ต่างกัน (ไม่มี collision ใน sample)", () => {
    const words = ["แมว", "สุนัข", "ช้าง", "เสือ", "รถ", "บ้าน", "โต๊ะ"];
    expect(new Set(words.map(hashWord)).size).toBe(words.length);
  });
});

describe("loadRecent / recordWord", () => {
  it("window<=0 → set ว่าง", () => {
    recordWord("แมว");
    expect(loadRecent(0).size).toBe(0);
  });

  it("เอา N ตัวท้าย", () => {
    ["a", "b", "c", "d"].forEach(recordWord);
    const recent = loadRecent(2);
    expect(recent.has(hashWord("c"))).toBe(true);
    expect(recent.has(hashWord("d"))).toBe(true);
    expect(recent.has(hashWord("b"))).toBe(false);
  });

  it("record คำที่เพิ่งใช้ → อยู่ใน loadRecent", () => {
    recordWord("จอยเกม");
    expect(loadRecent(5).has(hashWord("จอยเกม"))).toBe(true);
  });

  it("cap ที่ 500 รายการ", () => {
    for (let i = 0; i < 600; i++) recordWord(`w${i}`);
    // window ใหญ่กว่า cap → ได้แค่ 500 ตัวท้าย
    expect(loadRecent(1000).size).toBeLessThanOrEqual(500);
    expect(loadRecent(1000).has(hashWord("w0"))).toBe(false);
    expect(loadRecent(1000).has(hashWord("w599"))).toBe(true);
  });

  it("clearHistory ล้างหมด", () => {
    ["a", "b"].forEach(recordWord);
    clearHistory();
    expect(loadRecent(10).size).toBe(0);
  });
});
