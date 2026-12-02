// IdeaForge - Shared types used by frontend & API

export type Role =
  | "mahasiswa"
  | "developer"
  | "pelajar"
  | "umkm"
  | "profesional"
  | "content-creator"
  | "umum";

export const ROLE_OPTIONS: { value: Role; label: string; desc: string }[] = [
  { value: "mahasiswa", label: "Mahasiswa", desc: "Ide tugas, penelitian, startup, kompetisi" },
  { value: "developer", label: "Developer", desc: "Ide aplikasi, teknologi, dan proyek" },
  { value: "pelajar", label: "Pelajar", desc: "Ide proyek dan pengembangan keterampilan" },
  { value: "umkm", label: "UMKM", desc: "Inovasi produk dan strategi bisnis" },
  { value: "profesional", label: "Profesional", desc: "Solusi masalah pekerjaan dan produktivitas" },
  { value: "content-creator", label: "Content Creator", desc: "Ide konten dan strategi kreatif" },
  { value: "umum", label: "Masyarakat Umum", desc: "Solusi masalah sehari-hari" },
];

export const BUDGET_OPTIONS = [
  { value: "low", label: "Rendah", desc: "< Rp 500 ribu" },
  { value: "medium", label: "Menengah", desc: "Rp 500 ribu - 5 juta" },
  { value: "high", label: "Tinggi", desc: "> Rp 5 juta" },
] as const;

export const TIMELINE_OPTIONS = [
  { value: "short", label: "Singkat", desc: "< 1 bulan" },
  { value: "medium", label: "Menengah", desc: "1-3 bulan" },
  { value: "long", label: "Panjang", desc: "> 3 bulan" },
] as const;

export const CATEGORY_OPTIONS = [
  "Teknologi & Aplikasi",
  "Pendidikan",
  "Bisnis & Startup",
  "Produktivitas",
  "Kesehatan",
  "Lingkungan",
  "Sosial & Komunitas",
  "Konten & Kreatif",
  "Keuangan",
  "Lainnya",
] as const;

export type Profile = {
  id: string;
  name: string;
  role: string;
  expertise: string;
  interests: string;
  goals: string;
  budget: string;
  timeline: string;
};

export type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  relevance: number;
  feasibility: number;
  impact: number;
  affordability: number;
  capability: number;
  totalScore: number;
  estimatedCost: string;
  difficulty: string;
  risks: string;
  recommendation: string;
  saved: boolean;
  createdAt: string;
  request?: { problem: string; category: string };
};

export type Project = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  idea: {
    id: string;
    title: string;
    category: string;
    totalScore: number;
  };
  roadmap?: Roadmap | null;
};

export type Roadmap = {
  id: string;
  overview: string;
  totalDuration: string;
  estimatedBudget: string;
  keyResources: string;
  successMetrics: string;
  tasks: RoadmapTask[];
};

export type RoadmapTask = {
  id: string;
  phase: string;
  title: string;
  description: string;
  duration: string;
  completed: boolean;
};
