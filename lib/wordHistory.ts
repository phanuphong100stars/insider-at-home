import { loadJSON, saveJSON } from "./storage";

const KEY = "insider.wordHistory";
const MAX_HISTORY = 500;

/**
 * FNV-1a 32-bit → hex. Sync, deterministic.
 * เก็บ hash แทน plaintext ของคำลับ. word pool เป็น public อยู่แล้ว
 * จึงไม่ต้องใช้ crypto hash — FNV เร็วพอและ collision หายาก/ไม่มีผลร้าย
 * (แค่กันคำเกิน 1 คำในกรณีชนกัน).
 */
export function hashWord(w: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < w.length; i++) {
    h ^= w.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

/** hash ของ N คำสุ่มล่าสุด. window<=0 → set ว่าง (ไม่กันซ้ำ). */
export function loadRecent(window: number): Set<string> {
  if (window <= 0) return new Set();
  return new Set(loadJSON<string[]>(KEY, []).slice(-window));
}

/** บันทึกคำสุ่มที่ใช้ (เก็บ hash, trim ที่ MAX_HISTORY). */
export function recordWord(word: string): void {
  const all = loadJSON<string[]>(KEY, []);
  all.push(hashWord(word));
  saveJSON(KEY, all.slice(-MAX_HISTORY));
}

/** ล้างประวัติคำทั้งหมด. */
export function clearHistory(): void {
  saveJSON<string[]>(KEY, []);
}
