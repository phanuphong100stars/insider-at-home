"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Dices, Plus, RotateCcw } from "lucide-react";
import type { MasterMode, WordMode } from "@/types";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/types";
import { usePlayers } from "@/hooks/usePlayers";
import { useGameStore } from "@/hooks/useGameStore";
import { useSettings } from "@/hooks/useSettings";
import { useSound } from "@/hooks/useSound";
import { useHaptics } from "@/hooks/useHaptics";
import { loadWords, pickWord } from "@/lib/words";
import { loadRecent, recordWord } from "@/lib/wordHistory";
import { PageShell } from "@/components/common/PageShell";
import { GlassCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { PlayerList } from "@/components/setup/PlayerList";
import { MasterPicker } from "@/components/setup/MasterPicker";
import { WordPicker } from "@/components/setup/WordPicker";

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="min-w-0 truncate text-sm font-semibold uppercase tracking-wide text-muted">
          {title}
        </h2>
        {action && <div className="flex shrink-0 gap-1">{action}</div>}
      </div>
      {children}
    </section>
  );
}

export default function SetupPage() {
  const router = useRouter();
  const { settings } = useSettings();
  const { play } = useSound();
  const { vibrate } = useHaptics();
  const { start } = useGameStore();
  const {
    players,
    ready,
    add,
    remove,
    rename,
    reorder,
    shuffleOrder,
    reset,
  } = usePlayers();

  const [insiderCount, setInsiderCount] = useState(1);
  const [masterMode, setMasterMode] = useState<MasterMode>("random");
  const [masterId, setMasterId] = useState<string | null>(null);
  const [wordMode, setWordMode] = useState<WordMode>("random");
  const [customWord, setCustomWord] = useState("");
  const [starting, setStarting] = useState(false);

  const maxInsiders = Math.max(1, players.length - 2);

  // ปรับ insiderCount ให้ไม่เกินเพดานเมื่อจำนวนผู้เล่นเปลี่ยน
  useEffect(() => {
    setInsiderCount((c) => Math.min(Math.max(1, c), maxInsiders));
  }, [maxInsiders]);

  // ถ้า master ที่เลือกไว้ถูกลบ ให้ล้าง
  useEffect(() => {
    if (masterId && !players.some((p) => p.id === masterId)) setMasterId(null);
  }, [players, masterId]);

  const tooFew = players.length < MIN_PLAYERS;
  const needMaster = masterMode === "manual" && !masterId;
  const needWord = wordMode === "manual" && customWord.trim().length === 0;
  const canStart = !tooFew && !needMaster && !needWord && !starting;

  const startLabel = useMemo(() => {
    if (tooFew) return `ต้องมีผู้เล่นอย่างน้อย ${MIN_PLAYERS} คน`;
    if (needMaster) return "เลือก Master ก่อน";
    if (needWord) return "กรอกคำลับก่อน";
    return "🎲 สุ่มบทบาท & เริ่มเกม";
  }, [tooFew, needMaster, needWord]);

  async function handleStart() {
    if (!canStart) return;
    setStarting(true);
    play("start");
    vibrate([20, 40, 20]);
    try {
      let word = customWord.trim();
      if (wordMode === "random") {
        const data = await loadWords();
        word = pickWord(data, loadRecent(settings.noRepeatWindow));
        recordWord(word); // เก็บเฉพาะคำสุ่ม (custom ไม่นับ)
      }
      start({
        players,
        insiderCount,
        masterId: masterMode === "manual" ? masterId : null,
        word,
      });
      router.push("/reveal");
    } catch {
      setStarting(false);
    }
  }

  if (!ready) return null;

  return (
    <PageShell>
      <header className="mb-6 flex items-center gap-3">
        <Link href="/" aria-label="กลับ">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">ตั้งค่าเกม</h1>
      </header>

      <div className="flex-1 space-y-7">
        <Section
          title={`ผู้เล่น (${players.length})`}
          action={
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  shuffleOrder();
                  play("shuffle");
                  vibrate(15);
                }}
              >
                <Dices className="h-4 w-4" /> สุ่มลำดับ
              </Button>
              <Button variant="ghost" size="sm" onClick={reset}>
                <RotateCcw className="h-4 w-4" /> รีเซ็ต
              </Button>
            </>
          }
        >
          <PlayerList
            players={players}
            animate={settings.animations}
            onReorder={reorder}
            onRename={rename}
            onRemove={remove}
          />
          <Button
            variant="secondary"
            className="w-full"
            disabled={players.length >= MAX_PLAYERS}
            onClick={() => {
              add();
              play("tap");
            }}
          >
            <Plus className="h-5 w-5" />
            เพิ่มผู้เล่น
          </Button>
          <AnimatePresence>
            {tooFew && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="px-1 text-sm text-insider"
              >
                ต้องมีผู้เล่นอย่างน้อย {MIN_PLAYERS} คน
              </motion.p>
            )}
          </AnimatePresence>
        </Section>

        <Section title="จำนวน Insider">
          <GlassCard className="flex items-center justify-between gap-4 p-4">
            <p className="flex-1 text-sm text-muted">
              คนที่รู้คำลับ แต่ต้องแอบเนียน
            </p>
            <Stepper
              value={insiderCount}
              min={1}
              max={maxInsiders}
              onChange={setInsiderCount}
            />
          </GlassCard>
        </Section>

        <Section title="Master">
          <MasterPicker
            mode={masterMode}
            masterId={masterId}
            players={players}
            onModeChange={setMasterMode}
            onSelect={setMasterId}
          />
        </Section>

        <Section title="คำลับ">
          <WordPicker
            mode={wordMode}
            customWord={customWord}
            onModeChange={setWordMode}
            onWordChange={setCustomWord}
          />
        </Section>
      </div>

      <div className="mt-8 pt-2">
        <Button
          size="lg"
          className="w-full"
          disabled={!canStart}
          onClick={handleStart}
        >
          {startLabel}
        </Button>
      </div>
    </PageShell>
  );
}
