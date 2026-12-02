"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  Search,
  Sparkles,
  BookmarkCheck,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Idea } from "@/lib/types";
import { api } from "@/lib/api";
import { useApp } from "@/lib/store";
import { toast } from "@/hooks/use-toast";
import { ScoreBadge } from "./score-badge";
import { DifficultyBadge } from "./difficulty-badge";
import { formatRelative } from "./format";

export function MyInnovationsView() {
  const setView = useApp((s) => s.setView);
  const setIdeaDialogId = useApp((s) => s.setIdeaDialogId);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [savedOnly, setSavedOnly] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getIdeas(false)
      .then((r) => {
        if (active) setIdeas(r.ideas);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = ideas;
    if (savedOnly) list = list.filter((i) => i.saved);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }
    list = [...list];
    if (sortBy === "score") list.sort((a, b) => b.totalScore - a.totalScore);
    else if (sortBy === "recent") list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    else if (sortBy === "impact") list.sort((a, b) => b.impact - a.impact);
    return list;
  }, [ideas, query, sortBy, savedOnly]);

  async function toggleSaved(id: string, current: boolean) {
    try {
      await api.saveIdea(id, !current);
      setIdeas((prev) =>
        prev.map((i) => (i.id === id ? { ...i, saved: !current } : i))
      );
      toast({
        title: !current ? "Ide disimpan" : "Ide dihapus dari tersimpan",
      });
    } catch {
      toast({ title: "Gagal", variant: "destructive" });
    }
  }

  const savedCount = ideas.filter((i) => i.saved).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">My Innovations</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {savedCount} ide tersimpan dari {ideas.length} total ide dihasilkan.
          </p>
        </div>
        <Button onClick={() => setView("studio")} className="bg-gradient-idea text-white shadow-idea">
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Ide Baru
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari ide berdasarkan judul, deskripsi, atau kategori..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={savedOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setSavedOnly((v) => !v)}
            >
              <BookMarked className="mr-1.5 h-4 w-4" />
              {savedOnly ? "Tersimpan" : "Semua"}
            </Button>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger size="sm" className="w-[160px]">
                <SlidersHorizontal className="mr-1.5 h-4 w-4 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score">Skor tertinggi</SelectItem>
                <SelectItem value="recent">Terbaru</SelectItem>
                <SelectItem value="impact">Impact tertinggi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* List */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
            <BookMarked className="h-7 w-7 text-accent" />
          </div>
          <p className="font-medium text-foreground">
            {savedOnly ? "Belum ada ide tersimpan" : "Belum ada ide"}
          </p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {savedOnly
              ? "Simpan ide yang menarik dari Innovation Studio untuk menampilkannya di sini."
              : "Mulai menghasilkan ide dengan Innovation Studio."}
          </p>
          <Button onClick={() => setView("studio")} variant="outline" className="mt-4">
            <Sparkles className="mr-2 h-4 w-4" />
            Buka Innovation Studio
          </Button>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((idea, i) => (
            <motion.div
              key={idea.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
            >
              <Card className="group flex h-full flex-col p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <button
                    onClick={() => setIdeaDialogId(idea.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="line-clamp-2 font-medium text-foreground group-hover:text-accent">
                      {idea.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">{idea.category}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {formatRelative(idea.createdAt)}
                      </span>
                    </div>
                  </button>
                  <ScoreBadge score={idea.totalScore} size="sm" />
                </div>

                <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                  {idea.description}
                </p>

                <div className="mt-3 flex items-center justify-between">
                  <DifficultyBadge difficulty={idea.difficulty} />
                  <button
                    onClick={() => toggleSaved(idea.id, idea.saved)}
                    disabled={false}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                      idea.saved
                        ? "text-emerald-600 hover:bg-emerald-500/10"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {idea.saved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        Tersimpan
                      </>
                    ) : (
                      <>
                        <BookMarked className="h-3.5 w-3.5" />
                        Simpan
                      </>
                    )}
                  </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
