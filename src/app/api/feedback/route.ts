import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";

// POST /api/feedback
// Body: { ideaId?: string, action: "liked"|"selected"|"rejected", reason?: string }
export async function POST(req: Request) {
  const profile = await ensureProfile();
  const body = await req.json().catch(() => ({}));

  const action = ["liked", "selected", "rejected"].includes(body.action)
    ? body.action
    : "liked";

  // Validate idea ownership if provided
  let ideaId: string | undefined;
  if (typeof body.ideaId === "string") {
    const idea = await db.generatedIdea.findFirst({
      where: { id: body.ideaId, profileId: profile.id },
    });
    if (idea) ideaId = idea.id;
  }

  const feedback = await db.feedback.create({
    data: {
      ideaId,
      action,
      reason: typeof body.reason === "string" ? body.reason.slice(0, 300) : "",
    },
  });

  return NextResponse.json({ feedback: { id: feedback.id, action: feedback.action } });
}
