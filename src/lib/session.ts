// IdeaForge - Demo session helper
// Since the MVP runs without real auth, we bootstrap a single demo user/profile
// so every feature works end-to-end. All data is owned by this profile.

import { db } from "./db";

const DEMO_USER_ID = "demo-user";
const DEMO_PROFILE_SEED = {
  userId: DEMO_USER_ID,
  name: "Innovator",
  role: "developer",
  expertise: "JavaScript, React, Node.js",
  interests: "AI, Product, Startup",
  goals: "Membangun produk teknologi yang menyelesaikan masalah nyata",
  budget: "medium",
  timeline: "medium",
};

/**
 * Ensure a demo profile exists. Returns the profile.
 */
export async function ensureProfile() {
  let profile = await db.profile.findUnique({ where: { userId: DEMO_USER_ID } });
  if (!profile) {
    profile = await db.profile.create({ data: DEMO_PROFILE_SEED });
  }
  return profile;
}

export { DEMO_USER_ID };
