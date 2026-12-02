"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BookMarked,
  BookmarkCheck,
  ChevronRight,
  Coins,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Idea } from "@/lib/types";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { useApp } from "@/lib/store";
import { ScoreBadge, ScoreTier } from "./score-badge";
import { ScoreBreakdown } from "./score-breakdown";
import { DifficultyBadge } from "./difficulty-badge";

export function IdeaCard({
  idea,
  rank,
  onOpenDetail,
}: {
  idea: Idea;
  rank: number;
  onOpenDetail: () => void;
}) {
  const [saved, setSaved] = useState(idea.saved);
  const [saving, setSaving] = useState(false);
  const setView = useApp((s) => s.setView);

  async function handleSave() {
    setSaving(true);
    try {
      const next = !saved;
      await api.saveIdea(idea.id, next);
      setSaved(next);
      await api.sendFeedback({
        ideaId: idea.id,
        action: next ? "liked" : "rejected",
        reason: next ? "Disimpan pengguna" : "Dihapus pengguna",
      });
      toast({
        title: next ? "Ide disimpan" : "Ide dihapus",
        description: next
          ? "Ide ditambahkan ke My Innovations."
          : "Ide dihapus dari daftar tersimpan.",
      });
    } catch (e) {
      toast({
        title: "Gagal",
        description: e instanceof Error ? e.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  const isTop = rank === 1 && idea.totalScore >= 70;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: (rank - 1) * 0.08 }}
    >
      <Card
        className={`relative overflow-hidden p-5 transition-shadow hover:shadow-lg ${
          isTop ? "border-accent/40 ring-1 ring-accent/20" : ""
        }`}
      >
        {isTop && (
          <div className="absolute right-0 top-0 flex items-center gap-1 rounded-bl-lg bg-gradient-idea px-2.5 py-1 text-xs font-semibold text-white">
            <Trophy className="h-3 w-3" />
            Terbaik
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                isTop
                  ? "bg-gradient-idea text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {rank}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold leading-tight text-foreground">
                {idea.title}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="font-normal">
                  {idea.category}
                </Badge>
                <DifficultyBadge difficulty={idea.difficulty} />
                <ScoreTier score={idea.totalScore} />
              </div>
            </div>
          </div>
          <ScoreBadge score={idea.totalScore} size="lg" />
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {idea.description}
        </p>

        {/* Score breakdown */}
        <div className="mt-4 rounded-lg border border-border/60 bg-muted/20 p-3">
          <ScoreBreakdown
            scores={{
              relevance: idea.relevance,
              feasibility: idea.feasibility,
              impact: idea.impact,
              affordability: idea.affordability,
              capability: idea.capability,
            }}
            compact
          />
        </div>

        {/* Meta */}
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-md bg-muted/30 px-3 py-2">
            <Coins className="h-4 w-4 shrink-0 text-amber-500" />
            <div className="min-w-0">
              <div className="text-[11px] text-muted-foreground">Estimasi biaya</div>
              <div className="truncate text-xs font-medium text-foreground">
                {idea.estimatedCost || "—"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md bg-muted/30 px-3 py-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
            <div className="min-w-0">
              <div className="text-[11px] text-muted-foreground">Risiko utama</div>
              <div className="truncate text-xs font-medium text-foreground" title={idea.risks}>
                {idea.risks || "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendation */}
        <div className="mt-3 rounded-lg bg-accent/5 px-3 py-2 text-xs text-accent">
          <span className="font-medium">Rekomendasi: </span>
          {idea.recommendation}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className={saved ? "border-emerald-500/40 text-emerald-600" : ""}
          >
            {saved ? (
              <>
                <BookmarkCheck className="mr-1.5 h-4 w-4" />
                Tersimpan
              </>
            ) : (
              <>
                <BookMarked className="mr-1.5 h-4 w-4" />
                Simpan
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setView("projects")}
          >
            Buat Roadmap
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onOpenDetail} className="ml-auto">
            Detail
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
