# Insider — เกมปาร์ตี้ 🕵️

เกมปาร์ตี้แนว *Insider* เล่นบน **มือถือเครื่องเดียว** ส่งต่อกันดูบทบาท ไม่มีออนไลน์/backend/ล็อกอิน ทำงานออฟไลน์ได้หลังติดตั้งเป็น PWA

## รัน

```bash
npm install
npm run dev       # http://localhost:3000
```

## คำสั่งอื่น

```bash
npm run build     # static export → out/
npm run typecheck # ตรวจ TypeScript
npm run lint
npm run test      # unit tests (Vitest)
```

## วิธีเล่น

1. **ตั้งค่า** — จัดรายชื่อผู้เล่น (4–20 คน, ลาก/สุ่มลำดับได้), เลือกจำนวน Insider, Master (สุ่ม/เลือกเอง), คำลับ (สุ่ม/กรอกเอง)
2. **สุ่มบทบาท** — Master 1 คน, Insider ตามจำนวน, ที่เหลือ Commoner
3. **ส่งมือถือดูบทบาททีละคน** — แตะค้าง 1 วิ เปิดการ์ด → ดูเสร็จกดปุ่ม ข้อมูลหาย ย้อนดูไม่ได้
4. **เริ่มเกม** — จับเวลา คุยกันหา Insider หมดเวลาเฉลยกันเอง กด "จบเกม" เมื่อจบ

> บทบาทและคำลับอยู่ในหน่วยความจำเท่านั้น — ไม่เขียนลง storage รีเฟรชหน้าคือหายทันที (privacy)

## Deploy บน Vercel

โปรเจกต์เป็น **static export** (`output: "export"`) ไม่มี server runtime — Vercel เสิร์ฟได้เนทีฟ:

1. push ขึ้น Git repo
2. Import ที่ [vercel.com/new](https://vercel.com/new)
3. Framework preset = **Next.js** (ตรวจอัตโนมัติ), ไม่ต้องตั้ง env ใด ๆ
4. Deploy — เสร็จ

Build command `next build` และ output จะถูกจัดการโดย Vercel เอง service worker + manifest ใน `/public` ถูก serve ที่ root path ตามปกติ

## เทคโนโลยี

Next.js 15 (App Router) · TypeScript strict · Tailwind · Framer Motion · Web Audio (เสียงสังเคราะห์) · LocalStorage · PWA — ไม่มี backend/API/database
