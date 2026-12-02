"use client";

import { cn } from "@/lib/utils";
import { scoreTier } from "@/lib/scoring";

const TIER_STYLES: Record<string, string> = {
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20",
  accent: "bg-accent/10 text-accent ring-accent/20",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/20",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-400 ring-rose-500/20",
};

export function ScoreBadge({
  score,
  size = "default",
  className,
}: {
  score: number;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const tier = scoreTier(score);
  const sizeCls =
    size === "lg"
      ? "text-2xl font-bold px-4 py-1.5"
      : size === "sm"
        ? "text-xs font-semibold px-2 py-0.5"
        : "text-sm font-semibold px-2.5 py-1";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full ring-1 ring-inset tabular-nums",
        TIER_STYLES[tier.color],
        sizeCls,
        className
      )}
    >
      {score.toFixed(score % 1 === 0 ? 0 : 1)}
      <span className="opacity-60 text-[0.7em]">/100</span>
    </span>
  );
}

export function ScoreTier({ score }: { score: number }) {
  const tier = scoreTier(score);
  const labelMap: Record<string, string> = {
    emerald: "Excellent",
    accent: "Strong",
    amber: "Moderate",
    rose: "Weak",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TIER_STYLES[tier.color]
      )}
    >
      {labelMap[tier.color]}
    </span>
  );
}
