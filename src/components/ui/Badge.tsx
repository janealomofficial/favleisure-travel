import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "lagoon" | "sun" | "fjord" | "danger";

const variantStyles: Record<BadgeVariant, string> = {
  neutral: "bg-mist text-ink border-line",
  lagoon: "bg-lagoon/15 text-fjord border-lagoon/30",
  sun: "bg-sun/25 text-ink border-sun/40",
  fjord: "bg-fjord text-white border-fjord",
  danger: "bg-red-50 text-red-700 border-red-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold leading-none",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
