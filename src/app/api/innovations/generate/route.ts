import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";
import { generateInnovations } from "@/lib/ai";
import type { Idea } from "@/lib/types";

// POST /api/innovations/generate
// Body: { problem, category, context, budget }
// Calls AI to generate 3 ideas, persists them with scores, returns ranked list.
export async function POST(req: Request) {
  const start = Date.now();
  const body = await req.json().catch(() => ({}));

  const problem = typeof body.problem === "string" ? body.problem.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "Lainnya";
  const context = typeof body.context === "string" ? body.context.trim() : "";
  const budget = typeof body.budget === "string" ? body.budget : "medium";

  if (problem.length < 10) {
    return NextResponse.json(
      { error: "Masalah/kebutuhan minimal 10 karakter." },
      { status: 400 }
    );
  }

  const profile = await ensureProfile();

  // Persist the request
  const request = await db.innovationRequest.create({
    data: { profileId: profile.id, problem, category, context, budget },
  });

  let ideas;
  try {
    ideas = await generateInnovations({
      problem,
      category,
      context,
      budget,
      profile: {
        name: profile.name,
        role: profile.role,
        expertise: profile.expertise,
        interests: profile.interests,
        goals: profile.goals,
        budget: profile.budget,
        timeline: profile.timeline,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memanggil AI";
    await db.aiGeneration.create({
      data: {
        type: "innovation",
        input: JSON.stringify({ problem, category, context }),
        output: message,
        duration: Date.now() - start,
      },
    });
    return NextResponse.json({ error: message }, { status: 502 });
  }

  // Persist generated ideas
  const created = await Promise.all(
    ideas.map((idea) =>
      db.generatedIdea.create({
        data: {
          requestId: request.id,
          profileId: profile.id,
          title: idea.title,
          description: idea.description,
          category: idea.category,
          relevance: idea.scores.relevance,
          feasibility: idea.scores.feasibility,
          impact: idea.scores.impact,
          affordability: idea.scores.affordability,
          capability: idea.scores.capability,
          totalScore: idea.totalScore,
          estimatedCost: idea.estimatedCost,
          difficulty: idea.difficulty,
          risks: idea.risks,
          recommendation: idea.recommendation,
        },
      })
    )
  );

  await db.aiGeneration.create({
    data: {
      type: "innovation",
      input: JSON.stringify({ problem, category, context, budget }),
      output: JSON.stringify({ count: created.length, scores: created.map((c) => c.totalScore) }),
      duration: Date.now() - start,
    },
  });

  const out: Idea[] = created.map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    relevance: c.relevance,
    feasibility: c.feasibility,
    impact: c.impact,
    affordability: c.affordability,
    capability: c.capability,
    totalScore: c.totalScore,
    estimatedCost: c.estimatedCost,
    difficulty: c.difficulty,
    risks: c.risks,
    recommendation: c.recommendation,
    saved: c.saved,
    createdAt: c.createdAt.toISOString(),
    request: { problem, category },
  }));

  out.sort((a, b) => b.totalScore - a.totalScore);

  return NextResponse.json({ ideas: out, requestId: request.id });
}
