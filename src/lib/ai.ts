// IdeaForge - AI Service (backend only)
// Uses z-ai-web-dev-sdk for innovation generation, feature extraction & roadmap building.
// MUST be used in server-side code only.

import ZAI from "z-ai-web-dev-sdk";
import { clampScore, computeTotalScore, explainScore, type IdeaScores } from "./scoring";

// ---------- Types ----------

export interface ProfileContext {
  name: string;
  role: string;
  expertise: string;
  interests: string;
  goals: string;
  budget: string;
  timeline: string;
}

export interface GenerationInput {
  problem: string;
  category: string;
  context: string;
  budget: string;
  profile: ProfileContext;
}

export interface RawIdea {
  title: string;
  description: string;
  category: string;
  estimatedCost: string;
  difficulty: string; // easy, medium, hard
  risks: string;
  // Raw AI-estimated feature scores (0-100)
  relevance: number;
  feasibility: number;
  impact: number;
  affordability: number;
  capability: number;
}

export interface ScoredIdea extends RawIdea {
  scores: IdeaScores;
  totalScore: number;
  recommendation: string;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  description: string;
  duration: string;
}

export interface RoadmapResult {
  overview: string;
  totalDuration: string;
  estimatedBudget: string;
  keyResources: string;
  successMetrics: string;
  phases: RoadmapPhase[];
}

// ---------- SDK singleton ----------

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

// ---------- Prompt engineering ----------

function buildInnovationSystemPrompt(profile: ProfileContext): string {
  return `Anda adalah IdeaForge AI, sebuah AI Innovation Discovery & Recommendation Engine yang ahli dalam membantu pengguna menemukan peluang inovasi dan menghasilkan ide solusi yang relevan.

PRINSIP KERJA:
1. Pahami profil, tujuan, kemampuan, anggaran, dan keterbatasan pengguna sebelum memberikan rekomendasi.
2. Hasilkan 3 alternatif ide inovasi yang beragam (bukan variasi dari ide yang sama).
3. Setiap ide harus realistis, dapat direalisasikan, dan benar-benar menjawab masalah pengguna.
4. JANGAN mengarang data pasar, biaya aktual, atau klaim keberhasilan yang tidak dapat diverifikasi.
5. Nilai setiap ide secara jujur pada skala 0-100 untuk 5 kriteria:
   - relevance: kesesuaian dengan masalah & kebutuhan pengguna
   - feasibility: kemudahan implementasi (tim, waktu, teknologi)
   - impact: potensi dampak/manfaat
   - affordability: kesesuaian dengan anggaran pengguna
   - capability: kesesuaian dengan kemampuan & keahlian pengguna

PROFIL PENGGUNA:
- Nama: ${profile.name}
- Peran: ${profile.role}
- Keahlian: ${profile.expertise}
- Minat: ${profile.interests}
- Tujuan: ${profile.goals}
- Anggaran: ${profile.budget}
- Timeline: ${profile.timeline}

OUTPUT WAJIB: JSON valid saja, tanpa teks tambahan, tanpa markdown code fence, dengan struktur:
{
  "ideas": [
    {
      "title": "...",
      "description": "...(2-3 kalimat)...",
      "category": "...",
      "estimatedCost": "...(kisaran, mis. 'Rp 1-3 juta')...",
      "difficulty": "easy|medium|hard",
      "risks": "...(1-2 kalimat)...",
      "relevance": 0-100,
      "feasibility": 0-100,
      "impact": 0-100,
      "affordability": 0-100,
      "capability": 0-100
    }
  ]
}`;
}

function buildRoadmapSystemPrompt(idea: {
  title: string;
  description: string;
  category: string;
  estimatedCost: string;
}, profile: ProfileContext): string {
  return `Anda adalah IdeaForge AI Roadmap Generator. Tugas Anda mengubah sebuah ide inovasi menjadi rencana tindakan yang terstruktur, realistis, dan dapat dieksekusi.

PRINSIP:
1. Bagi roadmap menjadi 3-5 fase logis (mis. Riset & Validasi, Pengembangan MVP, Peluncuran, Evaluasi).
2. Setiap fase harus memiliki tugas konkret dengan estimasi durasi yang masuk akal.
3. Sesuaikan kompleksitas dengan kemampuan dan anggaran pengguna.
4. Sertakan sumber daya utama, estimasi anggaran total, dan metrik keberhasilan yang dapat diukur.
5. Jangan mengarang angka spesifik yang tidak dapat diverifikasi — gunakan kisaran.

PROFIL PENGGUNA:
- Peran: ${profile.role}
- Keahlian: ${profile.expertise}
- Anggaran: ${profile.budget}
- Timeline: ${profile.timeline}

IDE YANG AKAN DIUBAH MENJADI ROADMAP:
- Judul: ${idea.title}
- Deskripsi: ${idea.description}
- Kategori: ${idea.category}
- Estimasi biaya ide: ${idea.estimatedCost}

OUTPUT WAJIB: JSON valid saja, tanpa teks tambahan, tanpa markdown code fence, dengan struktur:
{
  "overview": "...(ringkasan 2-3 kalimat)...",
  "totalDuration": "...(mis. '8-12 minggu')...",
  "estimatedBudget": "...(kisaran)...",
  "keyResources": "...(daftar dipisah koma)...",
  "successMetrics": "...(daftar metrik yang dapat diukur)...",
  "phases": [
    {
      "phase": "Fase 1: ...",
      "title": "...",
      "description": "...(apa yang dikerjakan)...",
      "duration": "...(mis. '1-2 minggu')..."
    }
  ]
}`;
}

// ---------- JSON extraction helper ----------

function extractJson(text: string): unknown {
  if (!text) throw new Error("Respons AI kosong");
  // Strip markdown code fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }
  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: find first { ... } block
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Tidak dapat mengekstrak JSON dari respons AI");
  }
}

// ---------- Public AI functions ----------

/**
 * Generate 3 innovation ideas based on user input and profile context.
 * Combines AI generation with the weighted scoring engine.
 */
export async function generateInnovations(input: GenerationInput): Promise<ScoredIdea[]> {
  const zai = await getZAI();

  const userPrompt = `MASALAH / KEBUTUHAN:
${input.problem}

KATEGORI: ${input.category}
KONTEKS TAMBAHAN: ${input.context || "Tidak ada"}
ANGGARAN YANG DIMILIKI: ${input.budget}

Tolong hasilkan 3 alternatif ide inovasi yang beragam dan relevan untuk masalah di atas, dengan mempertimbangkan profil pengguna. Pastikan setiap ide memiliki pendekatan yang berbeda.`;

  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: buildInnovationSystemPrompt(input.profile) },
      { role: "user", content: userPrompt },
    ],
    thinking: { type: "disabled" },
  });

  const raw = completion.choices[0]?.message?.content;
  const parsed = extractJson(raw) as { ideas?: RawIdea[] };

  if (!parsed.ideas || !Array.isArray(parsed.ideas) || parsed.ideas.length === 0) {
    throw new Error("AI tidak menghasilkan ide yang valid");
  }

  // Refine: clamp scores, compute weighted total, generate explanation
  const scored: ScoredIdea[] = parsed.ideas.slice(0, 4).map((idea) => {
    const scores: IdeaScores = {
      relevance: clampScore(idea.relevance),
      feasibility: clampScore(idea.feasibility),
      impact: clampScore(idea.impact),
      affordability: clampScore(idea.affordability),
      capability: clampScore(idea.capability),
    };
    const totalScore = computeTotalScore(scores);
    const recommendation = explainScore(scores, totalScore);
    return {
      ...idea,
      difficulty: ["easy", "medium", "hard"].includes(idea.difficulty?.toLowerCase())
        ? idea.difficulty.toLowerCase()
        : "medium",
      scores,
      totalScore,
      recommendation,
    };
  });

  return scored;
}

/**
 * Generate an AI action roadmap for a selected idea.
 */
export async function generateRoadmap(
  idea: { title: string; description: string; category: string; estimatedCost: string },
  profile: ProfileContext
): Promise<RoadmapResult> {
  const zai = await getZAI();

  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: buildRoadmapSystemPrompt(idea, profile) },
      {
        role: "user",
        content: `Buatkan roadmap lengkap untuk ide "${idea.title}". Pastikan realistis dan dapat dieksekusi oleh pengguna dengan profil di atas.`,
      },
    ],
    thinking: { type: "disabled" },
  });

  const raw = completion.choices[0]?.message?.content;
  const parsed = extractJson(raw) as RoadmapResult;

  if (!parsed.overview || !parsed.phases || !Array.isArray(parsed.phases)) {
    throw new Error("AI tidak menghasilkan roadmap yang valid");
  }

  return {
    overview: parsed.overview,
    totalDuration: parsed.totalDuration || "",
    estimatedBudget: parsed.estimatedBudget || "",
    keyResources: parsed.keyResources || "",
    successMetrics: parsed.successMetrics || "",
    phases: parsed.phases.map((p) => ({
      phase: p.phase || "",
      title: p.title || "",
      description: p.description || "",
      duration: p.duration || "",
    })),
  };
}
