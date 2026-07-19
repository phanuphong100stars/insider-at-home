# Spec: Insider Party Game (Pass-and-Peek)

เกมปาร์ตี้แนว *Insider* เล่นบนมือถือ **เครื่องเดียว** ส่งต่อกันดูบทบาท ไม่มี backend/ออนไลน์/ห้อง/ล็อกอิน ทำงาน offline หลังติดตั้งเป็น PWA

---

## 1. Objective

**สร้างอะไร:** เว็บแอป (PWA) ที่ทำหน้าที่ *ผู้ช่วยแจกบทบาท* สำหรับเกม Insider ที่เล่นแบบตัวต่อตัวในสถานที่เดียวกัน เว็บสุ่มบทบาท (Master / Insider / Commoner) + คำลับ แล้วให้ผู้เล่นส่งมือถือดูบทบาททีละคน หลังดูครบ วางมือถือ เล่นเกมจริงนอกเว็บ

**ผู้ใช้:** กลุ่มเพื่อน 4–20 คนในงานปาร์ตี้ ถือมือถือ 1 เครื่อง

**Success = ทุกข้อจริงและทดสอบได้:**
- เปิดเว็บ ตั้งค่าผู้เล่น สุ่มบทบาท ดูครบทุกคน ถึงหน้า "เริ่มเกม" ได้โดยไม่ค้าง
- บทบาทที่ดูแล้ว **ย้อนกลับมาดูไม่ได้** และบทบาท **ไม่ถูกเขียนลง LocalStorage** (privacy)
- แจกบทบาทถูกเสมอ: Master 1, Insider = N ที่ตั้ง, ที่เหลือ Commoner ; Master+Insider เห็นคำลับ, Commoner ไม่เห็น
- ติดตั้งเป็น PWA แล้วเปิดใช้แบบ offline ได้ (โหลดครั้งแรกออนไลน์)
- `npm install && npm run dev` รันได้ทันที ไม่ต้องแก้โค้ดเพิ่ม
- Mobile-first, Dark mode default, animation ลื่น, ไม่มีองค์ประกอบให้คนข้าง ๆ แอบเห็นคำลับ

---

## 2. Tech Stack

| ส่วน | เลือกใช้ |
|---|---|
| Framework | Next.js 15 (App Router), output `export` (static, no server runtime) |
| Language | TypeScript strict |
| Styling | Tailwind CSS |
| UI kit | shadcn/ui (Radix primitives) |
| Animation | Framer Motion |
| Drag & drop | Framer Motion `Reorder` (**ไม่เพิ่ม dep ใหม่**) |
| Sound | Web Audio API synth (**ไม่มีไฟล์ .mp3**, offline 100%) |
| Vibration | `navigator.vibrate` (guard ก่อนใช้) |
| State | React state + `useReducer`; persist ตั้งค่า+รายชื่อผ่าน LocalStorage เท่านั้น |
| PWA | `manifest.webmanifest` + service worker (`next-pwa` หรือ hand-rolled) |
| Fonts | `next/font` — Thai font (เช่น IBM Plex Sans Thai / LINE Seed TH) cache ตอน build |
| Data | `/public/data/words-th.json` (~1,000 คำนามไทย) |

**ห้ามใช้:** Backend, API, Database, Firebase, Supabase, Prisma, Auth, multiplayer, room/lobby, QR.

---

## 3. Commands

```
Install:  npm install
Dev:      npm run dev
Build:    npm run build        # next build (static export → out/)
Start:    npm run start        # preview build
Lint:     npm run lint
Types:    npm run typecheck    # tsc --noEmit
```

---

## 4. Project Structure

```
app/
  layout.tsx            → root layout, fonts, theme provider, PWA meta
  page.tsx              → Home (เริ่มเกม / ตั้งค่า)
  setup/page.tsx        → ตั้งค่าเกม (ผู้เล่น, insider, master, คำลับ)
  reveal/page.tsx       → เปิดดูบทบาททีละคน (หน้าสำคัญสุด)
  settings/page.tsx     → Settings
components/
  ui/                   → shadcn components
  setup/                → PlayerList, PlayerRow, InsiderStepper, MasterPicker, WordPicker
  reveal/               → HandOffScreen, RoleCard, HoldToReveal, ProgressRing, AllDoneScreen
  common/               → GlassCard, PrimaryButton, PageTransition
hooks/
  useGameStore.ts       → reducer + context (in-memory game session)
  useSettings.ts        → LocalStorage-backed settings
  usePlayers.ts         → LocalStorage-backed player roster
  useSound.ts           → Web Audio synth
  useHaptics.ts         → vibrate wrapper
lib/
  roles.ts              → assignRoles() — สุ่มแจกบทบาท
  words.ts              → loadWords(), pickWord() — สุ่มกระจายสม่ำเสมอ
  shuffle.ts            → Fisher–Yates
  storage.ts            → typed LocalStorage helpers
types/
  index.ts              → Player, Role, GameConfig, GameSession, Settings, WordData
public/
  data/words-th.json
  manifest.webmanifest
  icons/                → PWA icons
styles/
  globals.css
SPEC.md
```

---

## 5. Code Style

TypeScript strict, function components, named exports for utils, `type` over `interface` for data shapes, Tailwind utility classes, ไม่มี `any`.

```ts
// types/index.ts
export type Role = "master" | "insider" | "commoner";

export type Player = { id: string; name: string; order: number };

export type Assignment = {
  player: Player;
  role: Role;
  word: string | null; // null = commoner (ไม่เห็นคำลับ)
};

// lib/roles.ts
export function assignRoles(
  players: Player[],
  insiderCount: number,
  word: string,
  masterId?: string, // undefined = สุ่ม
): Assignment[] {
  const pool = shuffle(players);
  const master = masterId
    ? pool.find((p) => p.id === masterId)!
    : pool[0];
  const rest = pool.filter((p) => p.id !== master.id);
  const insiders = shuffle(rest).slice(0, insiderCount);
  const insiderIds = new Set(insiders.map((p) => p.id));

  return players.map((p) => ({
    player: p,
    role:
      p.id === master.id ? "master" : insiderIds.has(p.id) ? "insider" : "commoner",
    word: p.id === master.id || insiderIds.has(p.id) ? word : null,
  }));
}
```

**Conventions:** kebab-case ไฟล์ hooks ยกเว้น component เป็น PascalCase; Thai UI strings inline (ไม่ทำ i18n — YAGNI); animation ทุกจุดเช็ค `settings.animations` ก่อน.

---

## 6. Testing Strategy

โปรเจกต์เล็ก, logic เสี่ยงอยู่ที่การแจกบทบาท + สุ่มคำ. เน้น unit test เฉพาะ logic บริสุทธิ์.

| Level | ครอบคลุม | ที่อยู่ |
|---|---|---|
| Unit | `assignRoles`, `pickWord`, `shuffle` | `lib/*.test.ts` (Vitest) |
| Manual | flow เปิดดูบทบาท, hold-to-reveal, PWA offline | checklist ใน PR |

**Unit ต้องพิสูจน์:**
- Master 1 คนเสมอ, Insider = N เป๊ะ, ที่เหลือ Commoner
- masterId ที่ระบุ ได้เป็น Master จริง
- Master/Insider มี `word`, Commoner `word === null`
- `pickWord` กระจายทุกหมวด, ไม่ออกคำซ้ำติดกันเกินสมควร
- words-th.json: ไม่มีคำซ้ำ, ~1,000 คำ, ทุก entry เป็น string ไม่ว่าง

Framework: Vitest (`npm run test`). ไม่ทำ e2e (YAGNI สำหรับสโคปนี้).

---

## 7. Boundaries

**Always:**
- Mobile-first; ปุ่มใหญ่กดมือเดียว; กลางจอ
- บทบาท/คำลับอยู่ใน memory เท่านั้น — **ห้าม** persist ลง LocalStorage
- guard `navigator.vibrate` / Web Audio ก่อนเรียก (feature-detect)
- respect `settings.animations` / `sound` / `haptics` ทุกจุด
- typecheck + lint ผ่านก่อน commit
- ผู้เล่น < 4 → ปิดปุ่มเริ่มเกม + ข้อความ "ต้องมีผู้เล่นอย่างน้อย 4 คน"

**Ask first:**
- เพิ่ม dependency ใหม่ (นอกเหนือ stack ข้างบน)
- เปลี่ยน schema words-th.json
- เปลี่ยน flow การเปิดดูบทบาท

**Never:**
- เพิ่ม backend/API/DB/auth/online/room/QR
- เขียนบทบาทหรือคำลับลง storage/URL/log
- ทำหน้าให้ย้อนกลับดูบทบาทที่ดูแล้วได้

---

## 8. Game Rules & Flow (ยืนยันจาก requirement)

**ตั้งค่า (setup):**
- ผู้เล่น default 4 คน ("ผู้เล่น 1..4"), เพิ่มได้ถึง ≥20, ลบได้, แก้ชื่อ (ว่าง → "ผู้เล่น X"), drag เรียง, 🎲 สุ่มลำดับ, รีเซ็ต
- Insider count: default 1, min 1, max = players − 2 (เหลือ Commoner ≥1 + Master)
- Master: สุ่ม | เลือกเอง
- คำลับ: สุ่มจาก json | กรอกเอง

**เปิดดู (reveal):** ต่อผู้เล่น เรียงตาม order
1. "ส่งโทรศัพท์ให้ {ชื่อ}" (hand-off)
2. การ์ดคว่ำ — **แตะค้าง 1 วิ** (ProgressRing) → พลิกการ์ด
3. แสดง: 👑 MASTER + คำลับ / 🕵️ INSIDER + คำลับ / 🙂 COMMONER + "คุณไม่เห็นคำลับ"
4. ปุ่ม "ดูเรียบร้อยแล้ว" → ข้อมูลหายจากจอ → คนถัดไป (ย้อนไม่ได้)

**จบ:** "ทุกคนได้รับบทบาทเรียบร้อยแล้ว / นำโทรศัพท์วางไว้ / เริ่มพูดคุยและเล่นเกมได้เลย" + 🎉 เริ่มเกม

**Animation:** card flip, fade, scale, slide, hold-progress, player transition, role-assign, start-game. หน่วง reasonable ไม่เร็วเกิน.

---

## 9. Decisions (เดิม Open Questions — ตัดสินแล้ว)

- **Light mode toggle:** อยู่ใน Settings เท่านั้น (ใช้ `next-themes`, default dark).
- **words-th.json schema:** grouped `{ categories: Record<string, string[]> }` — สุ่มกระจายสม่ำเสมอ + ตรวจซ้ำง่าย.

## 10. State Model

Session (บทบาท+คำลับ) อยู่ใน memory ล้วน ผ่าน React Context `GameProvider` (`useState`, ไม่ persist). รีเฟรช = หาย ตามข้อกำหนด privacy.

```ts
// hooks/useGameStore.tsx
type Ctx = {
  session: GameSession | null;           // { assignments, word }
  start: (args: { players; insiderCount; masterId; word }) => void;
  clear: () => void;                     // ล้างเมื่อจบเกม/ออกจาก reveal
};
```

Config + roster + settings เท่านั้นที่ลง LocalStorage (`usePlayers`, `useSettings`). **บทบาท/คำลับ ไม่ลง storage.**

## 11. Implementation Notes (สถานะจริง vs. §2/§4)

- `Player` = `{ id, name }` (ไม่มี `order` — เรียงตาม array index; drag = จัด array).
- State ใช้ `useState`+Context (ไม่ใช่ `useReducer` — session เล็ก, YAGNI).
- UI kit: shadcn-style components เขียนเอง + `class-variance-authority`/`clsx`/`tailwind-merge` — **ยังไม่ติดตั้ง Radix**; เพิ่มเมื่อจำเป็นจริง.
- Theme: `next-themes`; icons: `lucide-react`.
- PWA: hand-rolled `public/sw.js` + `public/manifest.webmanifest` (ไม่ใช้ `next-pwa`).
- ไฟล์เสริม: `hooks/useCountdown.ts`, `lib/cn.ts`, `lib/id.ts`.

---

# Feature Spec: No-Repeat Word Window

## 12. Objective

ให้ผู้ใช้ตั้งได้ว่า **กี่เกมล่าสุด** ที่คำลับ (สุ่ม) จะไม่ซ้ำกัน. ตั้ง `N` เกม → ในช่วง N เกมล่าสุด คำสุ่มจะไม่ออกซ้ำ; พ้น N เกมแล้วคำเดิมกลับมาออกได้.

**ผู้ใช้:** กลุ่มที่เล่นหลายรอบติดกัน ไม่อยากเจอคำเดิมเร็วเกินไป.
**Success:** เล่นสุ่มติดกัน ≤ N รอบ ไม่มีคำลับซ้ำ; รอบที่ N+1 คำแรกสุดมีสิทธิ์กลับมา; ปิดแอปเปิดใหม่ยังจำได้.

## 13. Decisions (ตัดสินแล้ว)

| หัวข้อ | เลือก | เหตุผล |
|---|---|---|
| จำคำยังไง | **เก็บ hash ลง LocalStorage** | ไม่เก็บ plaintext ของคำลับ — เคารพ boundary §7 |
| อัลกอริทึม hash | **FNV-1a 32-bit (sync)** ไม่ใช่ SHA-256 | `words-th.json` เป็น plaintext bundled = public อยู่แล้ว, crypto strength ไม่ช่วย privacy จริง (hash pool ย้อนได้). FNV sync → `pickWord` ไม่ต้อง async, ไม่พึ่ง `crypto.subtle`, โค้ดน้อย. Collision หายากและไม่มีผลร้าย (แค่กันคำเกิน 1 คำ) |
| ขอบเขต | **คำสุ่มเท่านั้น** | คำ custom ที่ผู้ใช้พิมพ์เอง = เจตนาชัด ไม่นับ ไม่กัน |
| ที่ตั้งค่า + default | **Settings, default 20** | อยู่รวมกับ theme/sound/haptics |
| range | `0`–`100`, `0` = ปิด | max 100 << pool ~1000 กันตันคำ |
| window ตัน (ไม่เหลือคำ) | fallback ปล่อยคำออก (ยอมซ้ำ) | กัน infinite loop; เกิดยากที่ N≤100 |

## 14. Data Model

```ts
// types/index.ts — Settings เพิ่ม field
export type Settings = {
  animations: boolean;
  sound: boolean;
  haptics: boolean;
  theme: ThemeMode;
  noRepeatWindow: number; // 0 = ปิด, default 20, max 100
};
```

- LocalStorage key ใหม่: `insider.wordHistory` = `string[]` (hex hash, ใหม่สุดท้าย array), cap `MAX_HISTORY = 500`.
- เก็บเฉพาะ hash ของ **คำสุ่ม** ที่ถูกใช้จริงตอนเริ่มเกม. คำ custom ไม่บันทึก.

## 15. Project Structure (เพิ่ม)

```
lib/
  wordHistory.ts   → hashWord(), loadRecent(window), recordWord()  + .test.ts
  words.ts         → pickWord() รับ exclude?: Set<string>
```

## 16. Code Style / API

```ts
// lib/wordHistory.ts
const KEY = "insider.wordHistory";
const MAX_HISTORY = 500;

/** FNV-1a 32-bit → hex. Sync, deterministic. ไม่เก็บ plaintext. */
export function hashWord(w: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < w.length; i++) {
    h ^= w.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

/** hash ของ N คำสุ่มล่าสุด (window<=0 → set ว่าง = ไม่กัน). */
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
```

```ts
// lib/words.ts — pickWord รับ exclude, retry เลี่ยงคำใน window
export function pickWord(data: WordData, exclude?: Set<string>): string {
  const pool = Object.values(data.categories).flat();
  let last = "";
  for (let i = 0; i < 60; i++) {
    last = pool[Math.floor(Math.random() * pool.length)]!;
    if (!exclude?.has(hashWord(last))) return last;
  }
  return last; // window ตันทั้ง pool → ยอมซ้ำ
}
```

```ts
// app/setup/page.tsx handleStart — flow เดิม + record
if (wordMode === "random") {
  const data = await loadWords();
  word = pickWord(data, loadRecent(settings.noRepeatWindow));
  recordWord(word); // เฉพาะคำสุ่ม
}
// wordMode === "manual": ไม่ record ไม่ exclude
```

Settings UI: เพิ่ม `Stepper` (หรือ segmented) สำหรับ `noRepeatWindow` ในหน้า Settings, ใช้ `setSetting("noRepeatWindow", n)`. label ไทย เช่น "กันคำซ้ำ (กี่เกมล่าสุด)", `0` แสดง "ปิด".

## 17. Testing Strategy (เพิ่ม)

`lib/wordHistory.test.ts` + ขยาย `lib/words.test.ts` (Vitest):
- `hashWord` deterministic (input เดิม → hash เดิม), คำต่างกันคน hash ต่างกัน (sample จาก pool จริง ไม่มี collision)
- `loadRecent(0)` → set ว่าง; `loadRecent(N)` → เอา N ตัวท้าย
- `recordWord` push แล้ว cap ที่ MAX_HISTORY
- `pickWord(data, exclude)` ไม่ออกคำที่อยู่ใน exclude (จน exclude ไม่ครอบทั้ง pool)
- จำลองเล่น N+2 รอบ: บันทึกทุกครั้ง, ยืนยันไม่มีซ้ำใน N รอบติดกัน, รอบ N+1 คำแรกกลับมาได้
- window ครอบทั้ง pool → pickWord ยัง return คำ (fallback ไม่ค้าง)

## 18. Boundaries (แก้ §7)

**Never (ปรับถ้อยคำ):** ไม่เก็บ **plaintext** ของคำลับ หรือบทบาท/assignment ที่ยังเล่นอยู่ ลง storage/URL/log. 
→ **อนุญาต:** เก็บ **one-way hash** ของคำสุ่มที่ใช้ไปแล้ว (เกมจบ) เพื่อกันซ้ำ. ไม่เก็บว่าใครได้บทบาทอะไร.

**Always:** respect `settings.noRepeatWindow`; scope = คำสุ่มเท่านั้น; `pickWord` มี fallback กันค้าง.
**Ask first:** เปลี่ยน algorithm hash เป็น crypto; เก็บ history เกิน hash (เช่น timestamp/plaintext).

## 19. Decisions (เดิม Open Questions)

- **ปุ่ม "ล้างประวัติคำ":** ✅ มี — ปุ่มใน Settings เรียก `clearHistory()` reset `insider.wordHistory`.
- **migrate settings เก่า:** merge DEFAULTS ใน `useSettings` (`{...DEFAULTS, ...loaded}`) รองรับ `noRepeatWindow` อัตโนมัติ ไม่ต้องทำเพิ่ม.

## 20. Status: ✅ Implemented

- UI ใช้ **preset chips** (ปิด/10/20/50/100) แทน stepper — เร็วกว่ากด ±1.
- 20 tests ผ่าน (`lib/wordHistory.test.ts` + `lib/words.test.ts`), typecheck + lint + build สะอาด.
