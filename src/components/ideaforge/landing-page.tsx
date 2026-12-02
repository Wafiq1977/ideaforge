"use client";

import {
  Sparkles,
  Brain,
  Target,
  GitBranch,
  BarChart3,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/store";

const FEATURES = [
  {
    icon: Brain,
    title: "Context-Aware AI Recommendation",
    desc: "AI memahami profil, tujuan, kemampuan, anggaran, dan keterbatasan Anda sebelum memberikan rekomendasi.",
  },
  {
    icon: BarChart3,
    title: "Intelligent Idea Scoring",
    desc: "Setiap ide dinilai berdasarkan potensi dampak, kelayakan, biaya, kesulitan, dan relevansi.",
  },
  {
    icon: Layers,
    title: "Multi-Idea Comparison",
    desc: "Bandingkan beberapa ide sekaligus. Ketahui kelebihan, kekurangan, risiko, dan alasan rekomendasi.",
  },
  {
    icon: GitBranch,
    title: "AI Action Roadmap",
    desc: "Ide terpilih otomatis dikembangkan menjadi tahapan pengerjaan, kebutuhan sumber daya, dan target.",
  },
  {
    icon: Target,
    title: "Idea Feasibility Analysis",
    desc: "Skor kelayakan, estimasi kesulitan, potensi dampak, kebutuhan biaya, dan risiko untuk setiap ide.",
  },
  {
    icon: Sparkles,
    title: "Continuous Learning",
    desc: "Sistem memanfaatkan umpan balik dan riwayat pilihan Anda untuk memperbaiki relevansi rekomendasi.",
  },
];

const STEPS = [
  {
    icon: Users,
    title: "User Context",
    desc: "Mengambil profil, keahlian, tujuan, masalah, dan anggaran pengguna.",
  },
  {
    icon: Brain,
    title: "AI Understanding",
    desc: "AI memahami masalah dan menyusun beberapa alternatif solusi.",
  },
  {
    icon: Target,
    title: "Feature Extraction",
    desc: "Mengidentifikasi biaya, kesulitan, dampak, dan relevansi tiap ide.",
  },
  {
    icon: BarChart3,
    title: "Recommendation",
    desc: "Menghitung skor tiap ide dengan weighted scoring algorithm.",
  },
  {
    icon: TrendingUp,
    title: "Ranking & Explanation",
    desc: "Mengurutkan ide dan menjelaskan alasannya kepada pengguna.",
  },
  {
    icon: Zap,
    title: "User Feedback",
    desc: "Merekam ide yang disukai, dipilih, dan ditolak untuk pembelajaran.",
  },
];

const USE_CASES = [
  { role: "Mahasiswa", need: "Ide tugas, penelitian, startup, kompetisi" },
  { role: "Developer", need: "Ide aplikasi, teknologi, dan proyek" },
  { role: "UMKM", need: "Inovasi produk dan strategi bisnis" },
  { role: "Profesional", need: "Solusi masalah pekerjaan dan produktivitas" },
  { role: "Content Creator", need: "Ide konten dan strategi kreatif" },
  { role: "Masyarakat Umum", need: "Solusi masalah sehari-hari" },
];

export function LandingPage() {
  const enterApp = useApp((s) => s.enterApp);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-idea shadow-idea">
              <Lightbulb className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-tight text-foreground">
                IdeaForge
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                AI Innovation Platform
              </span>
            </div>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Fitur
            </a>
            <a href="#how" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Cara Kerja
            </a>
            <a href="#usecases" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Use Cases
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => enterApp("dashboard")} className="hidden sm:inline-flex">
              Masuk Dashboard
            </Button>
            <Button size="sm" onClick={() => enterApp("studio")} className="bg-gradient-idea text-white shadow-idea hover:opacity-90">
              Mulai <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute left-1/2 top-0 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-idea opacity-10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <Badge variant="outline" className="mb-6 border-accent/30 bg-accent/5 text-accent">
              <Sparkles className="mr-1.5 h-3 w-3" />
              AI Innovation Discovery & Recommendation Platform
            </Badge>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Turn Problems Into{" "}
              <span className="bg-gradient-idea bg-clip-text text-transparent">Possibilities</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
              IdeaForge membantu Anda menemukan peluang, menghasilkan ide, memperoleh
              rekomendasi yang relevan, dan mengubah ide menjadi rencana tindakan yang
              terstruktur — didukung Artificial Intelligence.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                onClick={() => enterApp("studio")}
                className="h-12 px-8 bg-gradient-idea text-white shadow-idea hover:opacity-90"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Generate Ide Sekarang
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => enterApp("dashboard")}
                className="h-12 px-8"
              >
                Lihat Dashboard
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["Tanpa registrasi", "3 ide per permintaan", "Skor & roadmap otomatis"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  {t}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Formula highlight card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-16 max-w-4xl"
          >
            <Card className="overflow-hidden border-border/60 bg-card/60 p-6 backdrop-blur-sm sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Hybrid AI Recommendation Engine
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-foreground">
                    Weighted Scoring Algorithm
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Kombinasi AI generatif dan algoritma penilaian internal yang dapat diuji.
                  </p>
                </div>
                <div className="rounded-xl bg-gradient-navy px-6 py-4 font-mono text-sm text-white shadow-navy">
                  <div className="text-xs uppercase tracking-wider text-white/60">Formula</div>
                  <div className="mt-1 text-lg font-semibold">
                    S = 0.30R + 0.25F + 0.20I + 0.15A + 0.10C
                  </div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { k: "R", l: "Relevance", w: "30%" },
                  { k: "F", l: "Feasibility", w: "25%" },
                  { k: "I", l: "Impact", w: "20%" },
                  { k: "A", l: "Affordability", w: "15%" },
                  { k: "C", l: "Capability", w: "10%" },
                ].map((d) => (
                  <div key={d.k} className="rounded-lg border border-border/60 bg-background/60 p-3 text-center">
                    <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-md bg-gradient-idea text-xs font-bold text-white">
                      {d.k}
                    </div>
                    <div className="mt-2 text-xs font-medium text-foreground">{d.l}</div>
                    <div className="text-xs text-muted-foreground">{d.w}</div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Lima Pembeda Utama
          </h2>
          <p className="mt-4 text-muted-foreground">
            Bukan sekadar AI chatbot untuk menghasilkan ide. IdeaForge adalah sistem
            rekomendasi yang memberikan nilai tambah tersendiri.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Card className="group h-full border-border/60 p-6 transition-all hover:border-accent/40 hover:shadow-idea">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border/60 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4 border-accent/30">
              Cara Kerja
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Alur Pemrosesan Rekomendasi
            </h2>
            <p className="mt-4 text-muted-foreground">
              Enam tahap Hybrid AI Recommendation — dari memahami konteks pengguna
              hingga belajar dari umpan balik.
            </p>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="relative rounded-xl border border-border/60 bg-card p-6"
              >
                <div className="absolute right-5 top-5 text-5xl font-bold text-accent/10">
                  {i + 1}
                </div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section id="usecases" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Untuk Siapa IdeaForge?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Melayani berbagai kelompok dengan kebutuhan yang berbeda.
          </p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CASES.map((u) => (
            <Card key={u.role} className="border-border/60 p-5 transition-colors hover:border-accent/40">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-navy text-white">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{u.role}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{u.need}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-navy px-6 py-16 text-center shadow-navy sm:px-12 lg:py-20">
          <div className="absolute inset-0 bg-grid opacity-10" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Siap Mengubah Masalah Menjadi Peluang?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-balance text-white/70">
              Mulai gratis. Tanpa registrasi. Hasilkan ide, dapatkan rekomendasi,
              dan bangun roadmap dalam hitungan menit.
            </p>
            <Button
              size="lg"
              onClick={() => enterApp("studio")}
              className="mt-8 h-12 bg-white px-8 text-navy hover:bg-white/90"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Mulai Menginovasi
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-idea">
                <Lightbulb className="h-4 w-4 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-bold text-foreground">IdeaForge</span>
                <span className="text-[10px] text-muted-foreground">Turn Problems Into Possibilities</span>
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground sm:text-right">
              AI Innovation Discovery & Recommendation Platform
              <br className="hidden sm:block" />
              Dibangun dengan Next.js, TypeScript, Prisma &amp; AI.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
