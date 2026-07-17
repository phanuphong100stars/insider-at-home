"use client";

import type { WordMode } from "@/types";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented";

type Props = {
  mode: WordMode;
  customWord: string;
  onModeChange: (m: WordMode) => void;
  onWordChange: (w: string) => void;
};

export function WordPicker({
  mode,
  customWord,
  onModeChange,
  onWordChange,
}: Props) {
  return (
    <div className="space-y-3">
      <SegmentedControl
        value={mode}
        onChange={(v) => onModeChange(v as WordMode)}
        options={[
          { value: "random", label: "สุ่มคำลับ" },
          { value: "manual", label: "กรอกเอง" },
        ]}
      />
      {mode === "manual" && (
        <Input
          value={customWord}
          maxLength={40}
          placeholder="พิมพ์คำลับ…"
          onChange={(e) => onWordChange(e.target.value)}
        />
      )}
      {mode === "random" && (
        <p className="px-1 text-sm text-muted">
          ระบบจะสุ่มคำนามภาษาไทยให้ตอนเริ่มเกม
        </p>
      )}
    </div>
  );
}
