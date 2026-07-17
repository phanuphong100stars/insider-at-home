"use client";

import { useEffect } from "react";

/** ลงทะเบียน service worker สำหรับ PWA offline. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* offline ไม่พร้อมก็ไม่เป็นไร */
    });
  }, []);
  return null;
}
