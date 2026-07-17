"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

type Props = {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
};

export function Switch({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full p-1 transition-colors",
        checked ? "bg-accent" : "bg-border",
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 34 }}
        className={cn(
          "block h-6 w-6 rounded-full bg-white shadow-md",
          checked ? "ml-6" : "ml-0",
        )}
      />
    </button>
  );
}
