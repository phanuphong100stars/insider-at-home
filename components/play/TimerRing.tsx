"use client";

import { cn } from "@/lib/cn";

const R = 140;
const STROKE = 12;
const CIRC = 2 * Math.PI * R;

function fmt(sec: number): string {
  const s = Math.ceil(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

type Props = {
  remaining: number;
  duration: number;
  finished: boolean;
};

export function TimerRing({ remaining, duration, finished }: Props) {
  const progress = duration > 0 ? remaining / duration : 0;
  const size = (R + STROKE) * 2;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg className="absolute -rotate-90" width={size} height={size}>
        <circle
          cx={R + STROKE}
          cy={R + STROKE}
          r={R}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={STROKE}
        />
        <circle
          cx={R + STROKE}
          cy={R + STROKE}
          r={R}
          fill="none"
          stroke={finished ? "hsl(var(--insider))" : "hsl(var(--accent))"}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
          style={{ transition: "stroke-dashoffset 0.2s linear" }}
        />
      </svg>
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "whitespace-nowrap px-4 font-bold tabular-nums",
            finished ? "text-4xl text-insider" : "text-6xl",
          )}
        >
          {finished ? "หมดเวลา" : fmt(remaining)}
        </span>
      </div>
    </div>
  );
}
