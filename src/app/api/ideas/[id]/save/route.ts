import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";

// PATCH /api/ideas/[id]/save — toggle/save an idea
// Body: { saved: boolean }
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const profile = await ensureProfile();
  const body = await req.json().catch(() => ({}));

  const existing = await db.generatedIdea.findFirst({
    where: { id, profileId: profile.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Idea tidak ditemukan" }, { status: 404 });
  }

  const saved = body.saved === true;
  const updated = await db.generatedIdea.update({
    where: { id },
    data: { saved },
  });

  // Record feedback for continuous learning
  if (saved) {
    await db.feedback.create({
      data: { ideaId: id, action: "liked", reason: "Pengguna menyimpan ide" },
    });
  }

  return NextResponse.json({ idea: { id: updated.id, saved: updated.saved } });
}
