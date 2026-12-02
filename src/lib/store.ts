"use client";

import { create } from "zustand";

export type View =
  | "landing"
  | "dashboard"
  | "studio"
  | "innovations"
  | "projects"
  | "profile";

interface AppState {
  view: View;
  selectedIdeaId: string | null;
  selectedProjectId: string | null;
  // Idea detail dialog
  ideaDialogId: string | null;
  setView: (view: View) => void;
  setSelectedIdeaId: (id: string | null) => void;
  setSelectedProjectId: (id: string | null) => void;
  setIdeaDialogId: (id: string | null) => void;
  enterApp: (view?: View) => void;
}

export const useApp = create<AppState>((set) => ({
  view: "landing",
  selectedIdeaId: null,
  selectedProjectId: null,
  ideaDialogId: null,
  setView: (view) => set({ view }),
  setSelectedIdeaId: (id) => set({ selectedIdeaId: id }),
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
  setIdeaDialogId: (id) => set({ ideaDialogId: id }),
  enterApp: (view = "dashboard") => set({ view }),
}));
