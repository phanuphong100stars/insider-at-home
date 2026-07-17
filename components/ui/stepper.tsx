"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "./button";

type Props = {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
};

export function Stepper({ value, min, max, onChange }: Props) {
  return (
    <div className="flex items-center gap-4">
      <Button
        variant="secondary"
        size="icon"
        aria-label="ลด"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="h-5 w-5" />
      </Button>
      <span className="min-w-10 text-center text-2xl font-bold tabular-nums">
        {value}
      </span>
      <Button
        variant="secondary"
        size="icon"
        aria-label="เพิ่ม"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="h-5 w-5" />
      </Button>
    </div>
  );
}
