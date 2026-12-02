"use client";

import { cn } from "@/lib/utils";

const DIFFICULTY_STYLES = {
  easy: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-700 ring-amber-500/20",
  hard: "bg-rose-500/10 text-rose-700 ring-rose-500/20",
};

const DIFFICULTY_LABELS = {
  easy: "Mudah",
  medium: "Menengah",
  hard: "Sulit",
};

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const key = (difficulty || "medium") as keyof typeof DIFFICULTY_STYLES;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        DIFFICULTY_STYLES[key] ?? DIFFICULTY_STYLES.medium
      )}
    >
      {DIFFICULTY_LABELS[key] ?? DIFFICULTY_LABELS.medium}
    </span>
  );
}
