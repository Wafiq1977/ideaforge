"use client";

import { useState } from "react";
import {
  Lightbulb,
  LayoutDashboard,
  Sparkles,
  BookMarked,
  FolderKanban,
  Settings,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useApp, type View } from "@/lib/store";
import { ProfileMini } from "./profile-mini";

interface NavItem {
  view: View;
  label: string;
  icon: typeof LayoutDashboard;
  desc: string;
}

const NAV_ITEMS: NavItem[] = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard, desc: "Overview & statistik" },
  { view: "studio", label: "Innovation Studio", icon: Sparkles, desc: "Generate ide dengan AI" },
  { view: "innovations", label: "My Innovations", icon: BookMarked, desc: "Ide tersimpan" },
  { view: "projects", label: "Projects", icon: FolderKanban, desc: "Roadmap & tugas" },
  { view: "profile", label: "Profile", icon: Settings, desc: "Profil & preferensi" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const view = useApp((s) => s.view);
  const setViewRaw = useApp((s) => s.setView);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Wrap setView so the mobile drawer closes whenever navigation happens.
  const setView = (v: View) => {
    setViewRaw(v);
    setMobileOpen(false);
  };

  const currentLabel = NAV_ITEMS.find((n) => n.view === view)?.label ?? "Dashboard";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <SidebarContent view={view} setView={setView} />
      </aside>

      {/* Sidebar - mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-sidebar-border bg-sidebar animate-scale-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 text-sidebar-foreground/60 hover:text-sidebar-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent view={view} setView={setView} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/60 bg-background/80 px-4 backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-base font-semibold text-foreground sm:text-lg">{currentLabel}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView("landing")}
              className="text-muted-foreground"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              <span className="hidden sm:inline">Beranda</span>
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>

        {/* Footer */}
        <footer className="border-t border-border/60 px-4 py-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
            <span>IdeaForge — AI Innovation Discovery & Recommendation Platform</span>
            <span>Hybrid AI + Weighted Scoring Engine</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function SidebarContent({
  view,
  setView,
}: {
  view: View;
  setView: (v: View) => void;
}) {
  return (
    <>
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-idea shadow-idea">
          <Lightbulb className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-sidebar-foreground">
            IdeaForge
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
            AI Innovation Platform
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-thin scrollbar-dark">
        {NAV_ITEMS.map((item) => {
          const active = view === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={cn(
                "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", active ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground")} />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-medium">{item.label}</span>
                <span className={cn("text-[11px]", active ? "text-sidebar-primary-foreground/70" : "text-sidebar-foreground/40")}>
                  {item.desc}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <ProfileMini />
      </div>
    </>
  );
}
