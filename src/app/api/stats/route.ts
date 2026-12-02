import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";

// GET /api/stats — dashboard overview stats
export async function GET() {
  const profile = await ensureProfile();

  const [totalIdeas, savedIdeas, totalProjects, completedProjects, feedbackCount, aiCalls] =
    await Promise.all([
      db.generatedIdea.count({ where: { profileId: profile.id } }),
      db.generatedIdea.count({ where: { profileId: profile.id, saved: true } }),
      db.project.count({ where: { idea: { profileId: profile.id } } }),
      db.project.count({
        where: { idea: { profileId: profile.id }, status: "completed" },
      }),
      db.feedback.count({ where: { idea: { profileId: profile.id } } }),
      db.aiGeneration.count(),
    ]);

  // Average score across all ideas
  const agg = await db.generatedIdea.aggregate({
    where: { profileId: profile.id },
    _avg: { totalScore: true },
  });

  // Recent ideas (last 5)
  const recent = await db.generatedIdea.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      title: true,
      category: true,
      totalScore: true,
      saved: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    stats: {
      totalIdeas,
      savedIdeas,
      totalProjects,
      completedProjects,
      feedbackCount,
      aiCalls,
      avgScore: agg._avg.totalScore ? Math.round(agg._avg.totalScore * 10) / 10 : 0,
    },
    recent,
  });
}
