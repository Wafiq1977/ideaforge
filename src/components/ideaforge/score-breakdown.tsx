"use client";

import { SCORE_LABELS, type IdeaScores } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const DIM_COLORS: Record<string, string> = {
  R: "bg-accent",
  F: "bg-emerald-500",
  I: "bg-amber-500",
  A: "bg-sky-500",
  C: "bg-rose-400",
};

export function ScoreBreakdown({
  scores,
  compact = false,
}: {
  scores: IdeaScores;
  compact?: boolean;
}) {
  const dims = (Object.keys(SCORE_LABELS) as (keyof typeof SCORE_LABELS)[]).map((k) => ({
    key: k,
    label: SCORE_LABELS[k],
    value: scores[k],
  }));

  if (compact) {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {dims.map((d) => (
          <div key={d.key} className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold text-white",
                DIM_COLORS[d.label.id]
              )}
            >
              {d.label.id}
            </span>
            <span className="text-xs text-muted-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {dims.map((d) => (
        <div key={d.key} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold text-white",
                  DIM_COLORS[d.label.id]
                )}
              >
                {d.label.id}
              </span>
              <span className="font-medium text-foreground">{d.label.label}</span>
              <span className="text-muted-foreground">({d.label.weight}%)</span>
            </div>
            <span className="font-semibold tabular-nums text-foreground">{d.value}/100</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all", DIM_COLORS[d.label.id])}
              style={{ width: `${d.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
