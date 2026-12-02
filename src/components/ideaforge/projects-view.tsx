"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FolderKanban,
  GitBranch,
  CheckCircle2,
  Circle,
  Clock,
  Coins,
  Package,
  Gauge,
  Loader2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Project, Roadmap } from "@/lib/types";
import { api } from "@/lib/api";
import { useApp } from "@/lib/store";
import { toast } from "@/hooks/use-toast";
import { formatDate } from "./format";
import { ScoreBadge } from "./score-badge";

export function ProjectsView() {
  const setView = useApp((s) => s.setView);
  const selectedProjectId = useApp((s) => s.selectedProjectId);
  const setSelectedProjectId = useApp((s) => s.setSelectedProjectId);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getProjects()
      .then((r) => {
        if (!active) return;
        setProjects(r.projects);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [selectedProjectId]);

  const activeProject =
    selectedProjectId && projects.find((p) => p.id === selectedProjectId)
      ? projects.find((p) => p.id === selectedProjectId)
      : null;

  if (activeProject) {
    return (
      <ProjectDetail
        project={activeProject}
        onBack={() => setSelectedProjectId(null)}
        onTaskToggled={() => refreshProject(activeProject.id, setProjects)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Projects</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ide yang sudah diubah menjadi roadmap dengan milestone &amp; tugas.
          </p>
        </div>
        <Button onClick={() => setView("studio")} variant="outline">
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Ide
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
            <FolderKanban className="h-7 w-7 text-accent" />
          </div>
          <p className="font-medium text-foreground">Belum ada project</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Pilih ide dari Innovation Studio dan klik &ldquo;Generate Roadmap&rdquo;
            untuk membuat project dengan milestone AI.
          </p>
          <Button onClick={() => setView("innovations")} variant="outline" className="mt-4">
            Lihat Ide Tersimpan
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.05, 0.3) }}
            >
              <ProjectCard
                project={p}
                onOpen={() => setSelectedProjectId(p.id)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function refreshProject(id: string, setter: React.Dispatch<React.SetStateAction<Project[]>>) {
  api.getProjects().then((r) => {
    setter(r.projects);
  }).catch(() => {});
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const tasks = project.roadmap?.tasks ?? [];
  const done = tasks.filter((t) => t.completed).length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Card className="group cursor-pointer p-5 transition-shadow hover:shadow-md" onClick={onOpen}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-foreground group-hover:text-accent">
            {project.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {project.description}
          </p>
        </div>
        <ScoreBadge score={project.idea.totalScore} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="font-normal">
          {project.idea.category}
        </Badge>
        <StatusBadge status={project.status} />
      </div>

      {/* Progress */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {done}/{total} tugas selesai
          </span>
          <span className="font-medium tabular-nums text-foreground">{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-idea transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Dibuat {formatDate(project.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
          Buka roadmap
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    planning: { label: "Planning", cls: "bg-muted text-muted-foreground" },
    "in-progress": { label: "In Progress", cls: "bg-amber-500/10 text-amber-700" },
    completed: { label: "Completed", cls: "bg-emerald-500/10 text-emerald-700" },
  };
  const m = map[status] ?? map.planning;
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium", m.cls)}>
      {m.label}
    </span>
  );
}

// ---------- Project Detail ----------

function ProjectDetail({
  project,
  onBack,
  onTaskToggled,
}: {
  project: Project;
  onBack: () => void;
  onTaskToggled: () => void;
}) {
  const roadmap = project.roadmap;
  const tasks = roadmap?.tasks ?? [];
  const done = tasks.filter((t) => t.completed).length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Group tasks by phase
  const phases = tasks.reduce<Record<string, typeof tasks>>((acc, t) => {
    const key = t.phase || "Lainnya";
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  async function toggleTask(taskId: string, completed: boolean) {
    setTogglingId(taskId);
    try {
      await api.toggleTask(project.id, taskId, completed);
      onTaskToggled();
    } catch {
      toast({ title: "Gagal memperbarui tugas", variant: "destructive" });
    } finally {
      setTogglingId(null);
    }
  }

  if (!roadmap) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Roadmap tidak ditemukan untuk project ini.</p>
        <Button onClick={onBack} variant="outline" className="mt-4">Kembali</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowRight className="h-4 w-4 rotate-180" />
        Kembali ke daftar project
      </button>

      {/* Header */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-navy p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
                <GitBranch className="h-3 w-3" />
                AI Action Roadmap
              </div>
              <h2 className="text-balance text-xl font-bold sm:text-2xl">{project.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-white/70">{roadmap.overview}</p>
            </div>
            <ScoreBadge score={project.idea.totalScore} size="lg" className="shrink-0 bg-white/15 text-white ring-white/30" />
          </div>
        </div>

        {/* Progress bar */}
        <div className="border-b border-border/60 p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">Progress keseluruhan</span>
            <span className="tabular-nums text-muted-foreground">{done}/{total} tugas • {progress}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full bg-gradient-idea"
            />
          </div>
        </div>

        {/* Meta grid */}
        <div className="grid gap-px bg-border/60 sm:grid-cols-2 lg:grid-cols-4">
          <MetaCell icon={Clock} label="Total Durasi" value={roadmap.totalDuration} />
          <MetaCell icon={Coins} label="Estimasi Biaya" value={roadmap.estimatedBudget} />
          <MetaCell icon={Package} label="Sumber Daya Utama" value={roadmap.keyResources} />
          <MetaCell icon={Gauge} label="Metrik Keberhasilan" value={roadmap.successMetrics} />
        </div>
      </Card>

      {/* Tasks by phase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Milestone &amp; Tugas</h3>
          <span className="text-sm text-muted-foreground">{Object.keys(phases).length} fase</span>
        </div>

        {Object.entries(phases).map(([phase, phaseTasks], idx) => {
          const phaseDone = phaseTasks.filter((t) => t.completed).length;
          const phaseTotal = phaseTasks.length;
          const allDone = phaseDone === phaseTotal;
          return (
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold",
                        allDone
                          ? "bg-emerald-500 text-white"
                          : "bg-accent/10 text-accent"
                      )}
                    >
                      {allDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">{phase}</h4>
                      <p className="text-xs text-muted-foreground">
                        {phaseDone}/{phaseTotal} selesai
                      </p>
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-border/40">
                  {phaseTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-muted/20"
                    >
                      <button
                        onClick={() => toggleTask(task.id, !task.completed)}
                        disabled={togglingId === task.id}
                        className="mt-0.5 shrink-0"
                        aria-label={task.completed ? "Tandai belum selesai" : "Tandai selesai"}
                      >
                        {togglingId === task.id ? (
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : task.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground hover:text-accent" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h5
                            className={cn(
                              "text-sm font-medium",
                              task.completed
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            )}
                          >
                            {task.title}
                          </h5>
                          {task.duration && (
                            <Badge variant="outline" className="font-normal text-[10px]">
                              <Clock className="mr-1 h-3 w-3" />
                              {task.duration}
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {task.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function MetaCell({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-card p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-1.5 text-sm text-foreground">{value || "—"}</p>
    </div>
  );
}
