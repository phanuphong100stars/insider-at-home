"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Settings as SettingsIcon, Users } from "lucide-react";
import { PageShell } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <PageShell>
      <div className="flex flex-1 flex-col items-center justify-center gap-10 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.1 }}
          className="flex flex-col items-center gap-5"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-accent/15 text-5xl shadow-glow">
            🕵️
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Insider</h1>
            <p className="mt-2 text-muted">
              เกมปาร์ตี้ ส่งมือถือกันดูบทบาท
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="w-full space-y-3"
        >
          <Link href="/setup" className="block">
            <Button size="lg" className="w-full">
              <Play className="h-5 w-5" /> เริ่มเล่น
            </Button>
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/setup" className="block">
              <Button variant="secondary" size="md" className="w-full">
                <Users className="h-5 w-5" /> ผู้เล่น
              </Button>
            </Link>
            <Link href="/settings" className="block">
              <Button variant="secondary" size="md" className="w-full">
                <SettingsIcon className="h-5 w-5" /> ตั้งค่า
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>

      <p className="pt-6 text-center text-xs text-muted">
        4–20 คน · โทรศัพท์เครื่องเดียว · เล่นแบบออฟไลน์ได้
      </p>
    </PageShell>
  );
}
