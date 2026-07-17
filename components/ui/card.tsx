import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const GlassCard = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("glass rounded-3xl shadow-soft", className)}
      {...props}
    />
  ),
);
GlassCard.displayName = "GlassCard";
