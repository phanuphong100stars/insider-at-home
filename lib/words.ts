import type { WordData } from "@/types";
import { shuffle } from "./shuffle";
import { hashWord } from "./wordHistory";

/** Flatten grouped word data into a de-duped flat list. */
export function flattenWords(data: WordData): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of Object.values(data.categories)) {
    for (const raw of list) {
      const w = raw.trim();
      if (w && !seen.has(w)) {
        seen.add(w);
        out.push(w);
      }
    }
  }
  return out;
}

/**
 * สุ่มคำ กระจายสม่ำเสมอ: เลือกหมวดแบบสุ่มก่อน แล้วสุ่มคำในหมวด
 * (กันไม่ให้หมวดที่มีคำเยอะครองโอกาสมากเกินไป).
 * `exclude` = set ของ hash คำที่ห้ามออก (no-repeat window). ครอบคำล่าสุดด้วย.
 */
export function pickWord(data: WordData, exclude?: Set<string>): string {
  const categories = Object.values(data.categories).filter((c) => c.length > 0);
  if (categories.length === 0) throw new Error("ไม่มีคำในคลัง");

  let word = "";
  for (let attempt = 0; attempt < 60; attempt++) {
    const cat = shuffle(categories)[0]!;
    word = shuffle(cat)[0]!.trim();
    if (word && !exclude?.has(hashWord(word))) return word;
  }
  // fallback: window ครอบเกือบทั้ง pool — หาคำแรกที่ไม่ถูกกัน ไม่งั้นยอมซ้ำ
  const all = flattenWords(data);
  return all.find((w) => !exclude?.has(hashWord(w))) ?? word ?? all[0]!;
}

let cache: WordData | null = null;

/** โหลดคลังคำจาก /public/data/words-th.json (cache ในหน่วยความจำ). */
export async function loadWords(): Promise<WordData> {
  if (cache) return cache;
  const res = await fetch("/data/words-th.json");
  if (!res.ok) throw new Error("โหลดคลังคำไม่สำเร็จ");
  cache = (await res.json()) as WordData;
  return cache;
}
