import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";

// PATCH /api/projects/[id]/tasks/[taskId]
// Body: { completed: boolean }
// Toggle a roadmap task completion status.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await params;
  const profile = await ensureProfile();
  const body = await req.json().catch(() => ({}));

  // Verify ownership
  const project = await db.project.findFirst({
    where: { id, idea: { profileId: profile.id } },
  });
  if (!project) {
    return NextResponse.json({ error: "Project tidak ditemukan" }, { status: 404 });
  }

  const task = await db.roadmapTask.findFirst({
    where: { id: taskId, roadmap: { projectId: project.id } },
  });
  if (!task) {
    return NextResponse.json({ error: "Task tidak ditemukan" }, { status: 404 });
  }

  const completed = body.completed === true;
  const updated = await db.roadmapTask.update({
    where: { id: taskId },
    data: { completed },
  });

  // If all tasks completed, mark project as completed
  const allTasks = await db.roadmapTask.findMany({
    where: { roadmap: { projectId: project.id } },
    select: { completed: true },
  });
  const allDone = allTasks.length > 0 && allTasks.every((t) => t.completed);
  if (allDone && project.status !== "completed") {
    await db.project.update({ where: { id: project.id }, data: { status: "completed" } });
  } else if (!allDone && project.status === "completed") {
    await db.project.update({ where: { id: project.id }, data: { status: "in-progress" } });
  } else if (completed && project.status === "planning") {
    await db.project.update({ where: { id: project.id }, data: { status: "in-progress" } });
  }

  return NextResponse.json({ task: { id: updated.id, completed: updated.completed } });
}
