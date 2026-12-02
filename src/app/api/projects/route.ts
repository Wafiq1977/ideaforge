import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";

// GET /api/projects — list all projects for the demo profile
export async function GET() {
  const profile = await ensureProfile();

  const projects = await db.project.findMany({
    where: { idea: { profileId: profile.id } },
    include: {
      idea: { select: { id: true, title: true, category: true, totalScore: true } },
      roadmap: { include: { tasks: { orderBy: { createdAt: "asc" } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ projects });
}
