// IdeaForge - frontend API client helpers

import type { Idea, Profile, Project } from "./types";

async function parse<T>(resPromise: Promise<Response>): Promise<T> {
  const res = await resPromise;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof data.error === "string"
        ? data.error
        : `Permintaan gagal (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const api = {
  // Profile
  getProfile: async () =>
    parse<{ profile: Profile }>(fetch("/api/profile")),
  updateProfile: async (body: Partial<Profile>) =>
    parse<{ profile: Profile }>(
      fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    ),

  // Innovations
  generateInnovations: async (body: {
    problem: string;
    category: string;
    context: string;
    budget: string;
  }) =>
    parse<{ ideas: Idea[]; requestId: string }>(
      fetch("/api/innovations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    ),

  // Ideas
  getIdeas: async (savedOnly = false) =>
    parse<{ ideas: Idea[] }>(
      fetch(`/api/ideas${savedOnly ? "?saved=true" : ""}`)
    ),
  saveIdea: async (id: string, saved: boolean) =>
    parse<{ idea: { id: string; saved: boolean } }>(
      fetch(`/api/ideas/${id}/save`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saved }),
      })
    ),
  generateRoadmap: async (id: string) =>
    parse<{ project: Project }>(
      fetch(`/api/ideas/${id}/roadmap`, { method: "POST" })
    ),

  // Projects
  getProjects: async () => parse<{ projects: Project[] }>(fetch("/api/projects")),
  toggleTask: async (projectId: string, taskId: string, completed: boolean) =>
    parse<{ task: { id: string; completed: boolean } }>(
      fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      })
    ),

  // Feedback
  sendFeedback: async (body: {
    ideaId?: string;
    action: "liked" | "selected" | "rejected";
    reason?: string;
  }) => parse<{ feedback: { id: string; action: string } }>(
      fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    ),

  // Stats
  getStats: async () =>
    parse<{
      stats: {
        totalIdeas: number;
        savedIdeas: number;
        totalProjects: number;
        completedProjects: number;
        feedbackCount: number;
        aiCalls: number;
        avgScore: number;
      };
      recent: Array<{
        id: string;
        title: string;
        category: string;
        totalScore: number;
        saved: boolean;
        createdAt: string;
      }>;
    }>(fetch("/api/stats")),
};
