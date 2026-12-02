import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureProfile } from "@/lib/session";
import type { Profile } from "@/lib/types";

// GET /api/profile — return the demo profile
export async function GET() {
  const profile = await ensureProfile();
  const out: Profile = {
    id: profile.id,
    name: profile.name,
    role: profile.role,
    expertise: profile.expertise,
    interests: profile.interests,
    goals: profile.goals,
    budget: profile.budget,
    timeline: profile.timeline,
  };
  return NextResponse.json({ profile: out });
}

// PUT /api/profile — update the demo profile
export async function PUT(req: Request) {
  const body = await req.json().catch(() => ({}));
  const profile = await ensureProfile();

  const updated = await db.profile.update({
    where: { id: profile.id },
    data: {
      name: typeof body.name === "string" ? body.name.slice(0, 80) : profile.name,
      role: typeof body.role === "string" ? body.role : profile.role,
      expertise: typeof body.expertise === "string" ? body.expertise.slice(0, 300) : profile.expertise,
      interests: typeof body.interests === "string" ? body.interests.slice(0, 300) : profile.interests,
      goals: typeof body.goals === "string" ? body.goals.slice(0, 500) : profile.goals,
      budget: typeof body.budget === "string" ? body.budget : profile.budget,
      timeline: typeof body.timeline === "string" ? body.timeline : profile.timeline,
    },
  });

  const out: Profile = {
    id: updated.id,
    name: updated.name,
    role: updated.role,
    expertise: updated.expertise,
    interests: updated.interests,
    goals: updated.goals,
    budget: updated.budget,
    timeline: updated.timeline,
  };
  return NextResponse.json({ profile: out });
}
