"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Trash2, Vibrate, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import { useSound } from "@/hooks/useSound";
import { useHaptics } from "@/hooks/useHaptics";
import { clearHistory } from "@/lib/wordHistory";
import { cn } from "@/lib/cn";
import { PageShell } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { SegmentedControl } from "@/components/ui/segmented";

const NO_REPEAT_PRESETS = [0, 10, 20, 50, 100];

function Row({
  icon,
  title,
  desc,
  children,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-elevated/70 text-accent">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted">{desc}</p>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { settings, setSetting, ready } = useSettings();
  const { play } = useSound();
  const { vibrate } = useHaptics();
  const [cleared, setCleared] = useState(false);

  if (!ready) return null;

  return (
    <PageShell>
      <header className="mb-6 flex items-center gap-3">
        <Link href="/" aria-label="กลับ">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">ตั้งค่า</h1>
      </header>

      <div className="space-y-6">
        <GlassCard className="divide-y divide-border">
          <Row
            icon={<Sparkles className="h-5 w-5" />}
            title="แอนิเมชัน"
            desc="เอฟเฟกต์การเคลื่อนไหว"
          >
            <Switch
              label="แอนิเมชัน"
              checked={settings.animations}
              onChange={(v) => setSetting("animations", v)}
            />
          </Row>
          <Row
            icon={<Volume2 className="h-5 w-5" />}
            title="เสียง"
            desc="เอฟเฟกต์เสียง"
          >
            <Switch
              label="เสียง"
              checked={settings.sound}
              onChange={(v) => {
                setSetting("sound", v);
                if (v) setTimeout(() => play("success"), 50);
              }}
            />
          </Row>
          <Row
            icon={<Vibrate className="h-5 w-5" />}
            title="การสั่น"
            desc="สั่นเมื่อโต้ตอบ (ถ้ารองรับ)"
          >
            <Switch
              label="การสั่น"
              checked={settings.haptics}
              onChange={(v) => {
                setSetting("haptics", v);
                if (v) vibrate(30);
              }}
            />
          </Row>
        </GlassCard>

        <div className="space-y-3">
          <p className="px-1 text-sm font-semibold uppercase tracking-wide text-muted">
            ธีม
          </p>
          <SegmentedControl
            value={settings.theme}
            onChange={(v) => setSetting("theme", v as "light" | "dark")}
            options={[
              { value: "dark", label: "🌙 มืด" },
              { value: "light", label: "☀️ สว่าง" },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="px-1">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">
              กันคำซ้ำ
            </p>
            <p className="mt-1 text-sm text-muted">
              คำสุ่มจะไม่ออกซ้ำในกี่เกมล่าสุด
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {NO_REPEAT_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setSetting("noRepeatWindow", n);
                  play("tap");
                }}
                className={cn(
                  "min-w-[3.5rem] rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  settings.noRepeatWindow === n
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border text-muted hover:text-fg",
                )}
              >
                {n === 0 ? "ปิด" : `${n} เกม`}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              clearHistory();
              setCleared(true);
              vibrate(20);
            }}
            className="flex items-center gap-2 px-1 text-sm text-muted transition-colors hover:text-insider"
          >
            <Trash2 className="h-4 w-4" />
            {cleared ? "ล้างประวัติคำแล้ว" : "ล้างประวัติคำ"}
          </button>
        </div>
      </div>

      <div className="flex-1" />
      <p className="pt-6 text-center text-xs text-muted">
        Insider Party · เล่นออฟไลน์ได้ · ตั้งค่าจำไว้ในเครื่อง
      </p>
    </PageShell>
  );
}
