"use client";

import { useState } from "react";
import { Sparkles, Loader2, AlertCircle, Wand2, RotateCw, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUDGET_OPTIONS, CATEGORY_OPTIONS } from "@/lib/types";
import { api } from "@/lib/api";
import type { Idea } from "@/lib/types";
import { useApp } from "@/lib/store";
import { toast } from "@/hooks/use-toast";
import { IdeaCard } from "./idea-card";

const EXAMPLES = [
  {
    problem:
      "Saya seorang mahasiswa yang kesulitan mengatur waktu antara kuliah, tugas, dan kegiatan organisasi. Saya butuh solusi agar lebih produktif tanpa burnout.",
    category: "Produktivitas",
    context: "Saya memiliki laptop dan smartphone, terbiasa menggunakan aplikasi digital.",
    budget: "low",
  },
  {
    problem:
      "UMKM kuliner saya ingin menjangkau lebih banyak pelanggan tetapi anggaran pemasaran terbatas. Bagaimana cara meningkatkan penjualan secara organik?",
    category: "Bisnis & Startup",
    context: "Berjualan makanan khas daerah, sudah punya Instagram tapi belum aktif.",
    budget: "low",
  },
  {
    problem:
      "Sebagai developer, saya ingin membangun side project yang bisa menghasilkan passive income tapi tidak tahu ide apa yang potensial.",
    category: "Teknologi & Aplikasi",
    context: "Mahir React, Node.js, dan punya waktu di akhir pekan.",
    budget: "medium",
  },
];

export function InnovationStudio() {
  const [problem, setProblem] = useState("");
  const [category, setCategory] = useState<string>("Teknologi & Aplikasi");
  const [context, setContext] = useState("");
  const [budget, setBudget] = useState<string>("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const setIdeaDialogId = useApp((s) => s.setIdeaDialogId);

  async function handleGenerate() {
    if (problem.trim().length < 10) {
      setError("Masalah/kebutuhan minimal 10 karakter.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.generateInnovations({
        problem: problem.trim(),
        category,
        context: context.trim(),
        budget,
      });
      setIdeas(res.ideas);
      toast({
        title: `${res.ideas.length} ide dihasilkan`,
        description: "AI telah menilai dan mengurutkan ide berdasarkan skor rekomendasi.",
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Gagal memanggil AI";
      setError(msg);
      toast({ title: "Gagal", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  function loadExample(ex: (typeof EXAMPLES)[number]) {
    setProblem(ex.problem);
    setCategory(ex.category);
    setContext(ex.context);
    setBudget(ex.budget);
    setIdeas([]);
    setError(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Input form */}
      <div className="lg:col-span-2">
        <Card className="sticky top-24 p-6">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-idea shadow-idea">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Innovation Studio</h2>
              <p className="text-xs text-muted-foreground">AI Innovation Generator</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="problem" className="text-sm font-medium">
                Masalah / Kebutuhan <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="problem"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="Jelaskan masalah atau kebutuhan Anda secara spesifik. Mis: 'Saya kesulitan mengatur waktu antara kuliah dan organisasi...'"
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">{problem.length} karakter</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium">Kategori</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="context" className="text-sm font-medium">
                Konteks Tambahan <span className="text-muted-foreground">(opsional)</span>
              </Label>
              <Textarea
                id="context"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Sumber daya, keterbatasan, target audiens, atau informasi lain yang relevan..."
                rows={3}
                className="resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Anggaran</Label>
              <div className="grid grid-cols-3 gap-2">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBudget(b.value)}
                    className={`rounded-lg border p-3 text-left transition-all ${
                      budget === b.value
                        ? "border-accent bg-accent/5 ring-1 ring-accent"
                        : "border-border hover:border-accent/40"
                    }`}
                  >
                    <div className="text-sm font-medium text-foreground">{b.label}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">{b.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={loading || problem.trim().length < 10}
              className="w-full bg-gradient-idea text-white shadow-idea hover:opacity-90"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  AI sedang berpikir...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate 3 Ide
                </>
              )}
            </Button>
          </div>

          {/* Examples */}
          <div className="mt-6 border-t border-border/60 pt-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Contoh cepat
            </p>
            <div className="space-y-2">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => loadExample(ex)}
                  className="flex w-full items-center gap-2 rounded-lg border border-border/60 p-2.5 text-left text-xs transition-colors hover:border-accent/40 hover:bg-accent/5"
                >
                  <Target className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="line-clamp-1 text-foreground">{ex.problem}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Results */}
      <div className="lg:col-span-3">
          {loading ? (
            <LoadingState />
          ) : ideas.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-accent/20 bg-accent/5 p-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {ideas.length} ide dihasilkan &amp; dinilai
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Diurutkan berdasarkan skor rekomendasi tertinggi
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                  <RotateCw className="mr-1.5 h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Generate ulang</span>
                </Button>
              </div>

              {ideas.map((idea, i) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  rank={i + 1}
                  onOpenDetail={() => setIdeaDialogId(idea.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <Card className="border-accent/20 bg-accent/5 p-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-idea">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="absolute -inset-1 animate-pulse-slow rounded-xl bg-accent/30 blur-md" />
          </div>
          <div>
            <p className="font-semibold text-foreground">AI sedang bekerja...</p>
            <p className="text-sm text-muted-foreground">
              Memahami masalah, menghasilkan alternatif, menilai kelayakan.
            </p>
          </div>
        </div>
      </Card>
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="h-5 w-40 animate-pulse rounded bg-muted" />
            <div className="h-7 w-16 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="mb-4 h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="mt-4 grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, j) => (
              <div key={j} className="h-2 animate-pulse rounded bg-muted" />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="flex flex-col items-center justify-center border-dashed border-border/60 py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-idea shadow-idea">
          <Wand2 className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          Mulai Menghasilkan Ide
        </h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Jelaskan masalah atau kebutuhan Anda di sebelah kiri. AI IdeaForge
          akan menghasilkan 3 alternatif ide, menilai kelayakannya, dan
          mengurutkannya berdasarkan skor rekomendasi.
        </p>
        <div className="mt-6 grid gap-2 text-left sm:grid-cols-3">
          {[
            { n: "1", t: "Generate", d: "AI menghasilkan 3 ide" },
            { n: "2", t: "Score", d: "Weighted scoring algorithm" },
            { n: "3", t: "Rank", d: "Urut + alasan rekomendasi" },
          ].map((s) => (
            <div key={s.n} className="rounded-lg border border-border/60 p-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/10 text-xs font-bold text-accent">
                {s.n}
              </div>
              <div className="mt-2 text-sm font-medium text-foreground">{s.t}</div>
              <div className="text-xs text-muted-foreground">{s.d}</div>
            </div>
          ))}
        </div>
      </Card>
  );
}
