/** ID สั้นๆ สำหรับผู้เล่น (ไม่ต้อง crypto-strong). */
export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}
