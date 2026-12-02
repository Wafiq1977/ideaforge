import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";
import type { Idea } from "@/lib/types";

// GET /api/ideas?saved=true — list ideas (optionally only saved ones)
export async function GET(req: Request) {
  const profile = await ensureProfile();
  const url = new URL(req.url);
  const onlySaved = url.searchParams.get("saved") === "true";

  const rows = await db.generatedIdea.findMany({
    where: { profileId: profile.id, ...(onlySaved ? { saved: true } : {}) },
    include: { request: { select: { problem: true, category: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const out: Idea[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    category: r.category,
    relevance: r.relevance,
    feasibility: r.feasibility,
    impact: r.impact,
    affordability: r.affordability,
    capability: r.capability,
    totalScore: r.totalScore,
    estimatedCost: r.estimatedCost,
    difficulty: r.difficulty,
    risks: r.risks,
    recommendation: r.recommendation,
    saved: r.saved,
    createdAt: r.createdAt.toISOString(),
    request: r.request
      ? { problem: r.request.problem, category: r.request.category }
      : undefined,
  }));

  return NextResponse.json({ ideas: out });
}
