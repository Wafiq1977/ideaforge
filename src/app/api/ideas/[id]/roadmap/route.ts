import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";
import { generateRoadmap } from "@/lib/ai";

// POST /api/ideas/[id]/roadmap
// Generates an AI action roadmap for an idea and creates a Project.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const start = Date.now();
  const { id } = await params;
  const profile = await ensureProfile();

  const idea = await db.generatedIdea.findFirst({
    where: { id, profileId: profile.id },
  });
  if (!idea) {
    return NextResponse.json({ error: "Idea tidak ditemukan" }, { status: 404 });
  }

  // If a project already exists for this idea, return it instead of regenerating
  const existingProject = await db.project.findUnique({
    where: { ideaId: idea.id },
    include: { roadmap: { include: { tasks: { orderBy: { createdAt: "asc" } } } } },
  });
  if (existingProject && existingProject.roadmap) {
    return NextResponse.json({ project: existingProject });
  }

  // Generate roadmap via AI
  let roadmap;
  try {
    roadmap = await generateRoadmap(
      {
        title: idea.title,
        description: idea.description,
        category: idea.category,
        estimatedCost: idea.estimatedCost,
      },
      {
        name: profile.name,
        role: profile.role,
        expertise: profile.expertise,
        interests: profile.interests,
        goals: profile.goals,
        budget: profile.budget,
        timeline: profile.timeline,
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat roadmap";
    await db.aiGeneration.create({
      data: {
        type: "roadmap",
        input: JSON.stringify({ ideaId: idea.id, title: idea.title }),
        output: message,
        duration: Date.now() - start,
      },
    });
    return NextResponse.json({ error: message }, { status: 502 });
  }

  // Create project + roadmap + tasks in a transaction
  const project = await db.$transaction(async (tx) => {
    const proj = await tx.project.create({
      data: {
        ideaId: idea.id,
        title: idea.title,
        description: idea.description,
        status: "planning",
      },
    });

    const rm = await tx.roadmap.create({
      data: {
        projectId: proj.id,
        overview: roadmap.overview,
        totalDuration: roadmap.totalDuration,
        estimatedBudget: roadmap.estimatedBudget,
        keyResources: roadmap.keyResources,
        successMetrics: roadmap.successMetrics,
      },
    });

    await tx.roadmapTask.createMany({
      data: roadmap.phases.map((p) => ({
        roadmapId: rm.id,
        phase: p.phase,
        title: p.title,
        description: p.description,
        duration: p.duration,
      })),
    });

    // Mark idea as saved when turned into project
    await tx.generatedIdea.update({
      where: { id: idea.id },
      data: { saved: true },
    });

    // Record feedback
    await tx.feedback.create({
      data: { ideaId: idea.id, action: "selected", reason: "Ide dipilih menjadi proyek" },
    });

    return tx.project.findUnique({
      where: { id: proj.id },
      include: { roadmap: { include: { tasks: { orderBy: { createdAt: "asc" } } } } },
    });
  });

  await db.aiGeneration.create({
    data: {
      type: "roadmap",
      input: JSON.stringify({ ideaId: idea.id, title: idea.title }),
      output: JSON.stringify({ phases: roadmap.phases.length }),
      duration: Date.now() - start,
    },
  });

  return NextResponse.json({ project });
}
