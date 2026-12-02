"use client";

import { useEffect, useState } from "react";
import {
  Lightbulb,
  BookMarked,
  FolderKanban,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Brain,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApp } from "@/lib/store";
import { api } from "@/lib/api";
import { ScoreBadge } from "./score-badge";
import { formatRelative } from "./format";

type Stats = Awaited<ReturnType<typeof api.getStats>>["stats"];
type Recent = Awaited<ReturnType<typeof api.getStats>>["recent"][number];

export function DashboardView() {
  const setView = useApp((s) => s.setView);
  const setIdeaDialogId = useApp((s) => s.setIdeaDialogId);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getStats()
      .then((r) => {
        if (!active) return;
        setStats(r.stats);
        setRecent(r.recent);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      label: "Total Ide",
      value: stats?.totalIdeas ?? 0,
      icon: Lightbulb,
      color: "bg-accent/10 text-accent",
    },
    {
      label: "Ide Disimpan",
      value: stats?.savedIdeas ?? 0,
      icon: BookMarked,
      color: "bg-emerald-500/10 text-emerald-600",
    },
    {
      label: "Proyek Aktif",
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
      color: "bg-amber-500/10 text-amber-600",
    },
    {
      label: "Proyek Selesai",
      value: stats?.completedProjects ?? 0,
      icon: CheckCircle2,
      color: "bg-sky-500/10 text-sky-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-navy p-6 text-white shadow-navy sm:p-8"
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -bottom-10 right-20 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              Welcome to IdeaForge
            </div>
            <h2 className="text-balance text-2xl font-bold sm:text-3xl">
              Ubah masalah menjadi peluang inovasi
            </h2>
            <p className="mt-2 text-sm text-white/70">
              Mulai dengan menjelaskan masalah atau kebutuhan Anda. AI akan
              menghasilkan 3 ide, menilai kelayakannya, dan membantu Anda
              menyusun roadmap.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                onClick={() => setView("studio")}
                className="bg-white text-navy hover:bg-white/90"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Ide Baru
              </Button>
              <Button
                variant="outline"
                onClick={() => setView("innovations")}
                className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                Lihat Ide Saya
              </Button>
            </div>
          </div>
          <div className="hidden shrink-0 md:block">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
              <Brain className="h-12 w-12 text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-5">
                <Skeleton className="mb-3 h-10 w-10 rounded-lg" />
                <Skeleton className="mb-2 h-8 w-16" />
                <Skeleton className="h-4 w-24" />
              </Card>
            ))
          : cards.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="p-5 transition-shadow hover:shadow-md">
                  <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}>
                    <c.icon className="h-5 w-5" />
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-foreground">{c.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{c.label}</div>
                </Card>
              </motion.div>
            ))}
      </div>

      {/* Engine insight + recent activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Engine insight */}
        <Card className="p-6 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            <h3 className="font-semibold text-foreground">Engine Insight</h3>
          </div>
          <div className="space-y-4">
            <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
              <div className="text-xs text-muted-foreground">Rata-rata skor ide</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-foreground">
                  {stats?.avgScore?.toFixed(1) ?? "0"}
                </span>
                <span className="text-sm text-muted-foreground">/100</span>
              </div>
              {stats && stats.totalIdeas > 0 && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Dari {stats.totalIdeas} ide yang dihasilkan AI
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border/60 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Brain className="h-3.5 w-3.5" />
                  AI Calls
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-foreground">
                  {stats?.aiCalls ?? 0}
                </div>
              </div>
              <div className="rounded-lg border border-border/60 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Feedback
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-foreground">
                  {stats?.feedbackCount ?? 0}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Recent activity */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-accent" />
              <h3 className="font-semibold text-foreground">Ide Terbaru</h3>
            </div>
            {recent.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setView("innovations")}>
                Lihat semua <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            )}
          </div>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <EmptyRecent onCreate={() => setView("studio")} />
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto scrollbar-thin">
              {recent.map((idea) => (
                <button
                  key={idea.id}
                  onClick={() => setIdeaDialogId(idea.id)}
                  className="flex w-full items-center gap-3 rounded-lg border border-border/60 p-3 text-left transition-colors hover:border-accent/40 hover:bg-accent/5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {idea.title}
                      </span>
                      {idea.saved && (
                        <BookMarked className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{idea.category}</span>
                      <span>•</span>
                      <span>{formatRelative(idea.createdAt)}</span>
                    </div>
                  </div>
                  <ScoreBadge score={idea.totalScore} size="sm" />
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyRecent({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/60 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
        <Lightbulb className="h-6 w-6 text-accent" />
      </div>
      <p className="text-sm font-medium text-foreground">Belum ada ide</p>
      <p className="mt-1 max-w-xs text-xs text-muted-foreground">
        Mulai generate ide pertama Anda dengan Innovation Studio.
      </p>
      <Button size="sm" onClick={onCreate} className="mt-4 bg-gradient-idea text-white">
        <Sparkles className="mr-1.5 h-4 w-4" />
        Generate Ide
      </Button>
    </div>
  );
}
