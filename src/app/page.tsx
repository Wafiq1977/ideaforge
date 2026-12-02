"use client";

import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { LandingPage } from "@/components/ideaforge/landing-page";
import { AppShell } from "@/components/ideaforge/app-shell";
import { DashboardView } from "@/components/ideaforge/dashboard-view";
import { InnovationStudio } from "@/components/ideaforge/innovation-studio";
import { MyInnovationsView } from "@/components/ideaforge/my-innovations-view";
import { ProjectsView } from "@/components/ideaforge/projects-view";
import { ProfileView } from "@/components/ideaforge/profile-view";
import { IdeaDetailDialog } from "@/components/ideaforge/idea-detail-dialog";

export default function Home() {
  const view = useApp((s) => s.view);

  // Scroll to top on view change
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [view]);

  if (view === "landing") {
    return (
      <>
        <LandingPage />
        <IdeaDetailDialog />
      </>
    );
  }

  return (
    <>
      <AppShell>
        {view === "dashboard" && <DashboardView />}
        {view === "studio" && <InnovationStudio />}
        {view === "innovations" && <MyInnovationsView />}
        {view === "projects" && <ProjectsView />}
        {view === "profile" && <ProfileView />}
      </AppShell>
      <IdeaDetailDialog />
    </>
  );
}
