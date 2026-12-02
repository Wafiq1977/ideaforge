"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Coins,
  AlertTriangle,
  GitBranch,
  Loader2,
  BookMarked,
  BookmarkCheck,
  Target,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Idea } from "@/lib/types";
import { useApp } from "@/lib/store";
import { toast } from "@/hooks/use-toast";
import { ScoreBadge, ScoreTier } from "./score-badge";
import { ScoreBreakdown } from "./score-breakdown";
import { DifficultyBadge } from "./difficulty-badge";
import { SCORE_LABELS } from "@/lib/scoring";

export function IdeaDetailDialog() {
  const ideaDialogId = useApp((s) => s.ideaDialogId);
  const setIdeaDialogId = useApp((s) => s.setIdeaDialogId);
  const setView = useApp((s) => s.setView);
  const setSelectedIdeaId = useApp((s) => s.setSelectedIdeaId);
  const setSelectedProjectId = useApp((s) => s.setSelectedProjectId);

  const [idea, setIdea] = useState<Idea | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [buildingRoadmap, setBuildingRoadmap] = useState(false);

  // Load full idea list and find the selected one
  useEffect(() => {
    if (!ideaDialogId) {
      setIdea(null);
      return;
    }
    setLoading(true);
    api
      .getIdeas(false)
      .then((r) => {
        const found = r.ideas.find((i) => i.id === ideaDialogId);
        setIdea(found ?? null);
        setSaved(found?.saved ?? false);
      })
      .catch(() => setIdea(null))
      .finally(() => setLoading(false));
  }, [ideaDialogId]);

  async function handleSave() {
    if (!idea) return;
    setSaving(true);
    try {
      const next = !saved;
      await api.saveIdea(idea.id, next);
      setSaved(next);
      await api.sendFeedback({
        ideaId: idea.id,
        action: next ? "liked" : "rejected",
        reason: next ? "Disimpan dari detail" : "Dibatalkan",
      });
      toast({
        title: next ? "Ide disimpan" : "Ide dihapus dari tersimpan",
      });
    } catch {
      toast({ title: "Gagal menyimpan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleBuildRoadmap() {
    if (!idea) return;
    setBuildingRoadmap(true);
    try {
      const res = await api.generateRoadmap(idea.id);
      toast({
        title: "Roadmap dibuat!",
        description: "Project workspace siap dengan milestone & tugas.",
      });
      setSelectedIdeaId(idea.id);
      setSelectedProjectId(res.project.id);
      setIdeaDialogId(null);
      setView("projects");
    } catch (e) {
      toast({
        title: "Gagal membuat roadmap",
        description: e instanceof Error ? e.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setBuildingRoadmap(false);
    }
  }

  const open = ideaDialogId !== null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && setIdeaDialogId(null)}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="space-y-4 py-6">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : idea ? (
          <>
            <DialogHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <DialogTitle className="text-balance text-xl">
                    {idea.title}
                  </DialogTitle>
                  <DialogDescription className="mt-1">
                    {idea.request?.problem && (
                      <span className="line-clamp-2">
                        Untuk masalah: &ldquo;{idea.request.problem}&rdquo;
                      </span>
                    )}
                  </DialogDescription>
                </div>
                <ScoreBadge score={idea.totalScore} size="lg" />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{idea.category}</Badge>
                <DifficultyBadge difficulty={idea.difficulty} />
                <ScoreTier score={idea.totalScore} />
              </div>
            </DialogHeader>

            <div className="space-y-5">
              {/* Description */}
              <div>
                <h4 className="mb-1.5 text-sm font-semibold text-foreground">Deskripsi</h4>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {idea.description}
                </p>
              </div>

              {/* Score breakdown */}
              <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-accent" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Feasibility Analysis — Weighted Scoring
                  </h4>
                </div>
                <ScoreBreakdown
                  scores={{
                    relevance: idea.relevance,
                    feasibility: idea.feasibility,
                    impact: idea.impact,
                    affordability: idea.affordability,
                    capability: idea.capability,
                  }}
                />
                <div className="mt-3 border-t border-border/60 pt-3">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Formula:</span>{" "}
                    S = 0.30R + 0.25F + 0.20I + 0.15A + 0.10C —{" "}
                    {Object.values(SCORE_LABELS)
                      .map((l) => `${l.id} ${l.weight}%`)
                      .join(", ")}
                  </p>
                </div>
              </div>

              {/* Recommendation */}
              <div className="rounded-lg bg-accent/5 px-4 py-3">
                <div className="text-xs font-medium uppercase tracking-wider text-accent">
                  Alasan Rekomendasi
                </div>
                <p className="mt-1 text-sm text-foreground">{idea.recommendation}</p>
              </div>

              {/* Meta grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border/60 p-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Coins className="h-4 w-4 text-amber-500" />
                    Estimasi Biaya
                  </div>
                  <p className="mt-1 text-sm text-foreground">{idea.estimatedCost || "—"}</p>
                </div>
                <div className="rounded-lg border border-border/60 p-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                    Risiko Utama
                  </div>
                  <p className="mt-1 text-sm text-foreground">{idea.risks || "—"}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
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
                      Simpan Ide
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={handleBuildRoadmap}
                  disabled={buildingRoadmap}
                  className="ml-auto bg-gradient-idea text-white shadow-idea hover:opacity-90"
                >
                  {buildingRoadmap ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Membuat roadmap...
                    </>
                  ) : (
                    <>
                      <GitBranch className="mr-1.5 h-4 w-4" />
                      Generate Roadmap
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Ide tidak ditemukan.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
