"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { CompanionProvider, useCompanion } from "@/components/companion-provider";
import { AppShell, type AppSection } from "@/components/app-shell";
import { DashboardView } from "@/components/views/dashboard-view";
import { SkillsView } from "@/components/views/skills-view";
import { LeetCodeView } from "@/components/views/leetcode-view";
import { AcademyView } from "@/components/views/academy-view";
import { MentorView } from "@/components/views/mentor-view";
import { AgenticView } from "@/components/views/agentic-view";
import { NqtView } from "@/components/views/nqt-view";
import { ProjectsView } from "@/components/views/projects-view";
import { PlannerView } from "@/components/views/planner-view";
import { RoadmapView } from "@/components/views/roadmap-view";
import { ProgressView } from "@/components/views/progress-view";
import { NotesView } from "@/components/views/notes-view";
import { SettingsView } from "@/components/views/settings-view";
import { PlannerCard } from "@/components/planner-ui";

function CompanionRouter() {
  const [active, setActive] = useState<AppSection>("roadmap");
  const { loading, error, refresh } = useCompanion();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <PlannerCard tone="paper" className="flex items-center gap-3 px-6 py-5">
          <Loader2 className="h-5 w-5 animate-spin text-deep-green" />
          <span className="font-hand text-lg text-charcoal">
            Opening your 2027 learning journal...
          </span>
        </PlannerCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <PlannerCard tone="coral" className="max-w-md space-y-3 text-center">
          <h1 className="font-display text-2xl font-bold italic text-charcoal">
            Could not load journal
          </h1>
          <p className="text-sm text-charcoal/90">{error}</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="planner-btn bg-paper px-4 py-2 text-sm text-charcoal"
          >
            Try again
          </button>
        </PlannerCard>
      </div>
    );
  }

  return (
    <AppShell active={active} onNavigate={setActive}>
      {active === "roadmap" && <RoadmapView onNavigate={setActive} />}
      {active === "dashboard" && <DashboardView onNavigate={setActive} />}
      {active === "skills" && <SkillsView />}
      {active === "leetcode" && <LeetCodeView />}
      {active === "academy" && <AcademyView />}
      {active === "agentic" && <AgenticView />}
      {active === "nqt" && <NqtView />}
      {active === "projects" && <ProjectsView />}
      {active === "planner" && <PlannerView onNavigate={setActive} />}
      {active === "progress" && <ProgressView />}
      {active === "notes" && <NotesView />}
      {active === "mentor" && <MentorView />}
      {active === "settings" && <SettingsView />}
    </AppShell>
  );
}

export function CompanionApp() {
  return (
    <CompanionProvider>
      <CompanionRouter />
    </CompanionProvider>
  );
}
