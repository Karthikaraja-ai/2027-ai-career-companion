"use client";

import React, { useMemo } from "react";
import { ArrowRight, Award, Code2, FolderGit2, Flame, Target } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { computeOverallCareerMetrics } from "@/lib/metrics";
import { getWeekById } from "@/lib/annual-roadmap";
import {
  ClapperBadge,
  PlannerCard,
  ProgressBar,
  SectionHeading,
} from "@/components/planner-ui";
import type { AppSection } from "@/components/app-shell";

interface DashboardViewProps {
  onNavigate: (section: AppSection) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { db } = useCompanion();

  const data = useMemo(() => {
    if (!db) return null;
    const metrics = computeOverallCareerMetrics(db);
    const { month, week } = getWeekById(db.roadmap.activeWeekId);
    return { metrics, month, week };
  }, [db]);

  if (!db || !data) return null;
  const { metrics, month, week } = data;

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Single source of truth · Evidence-based"
        title="Career Dashboard"
        subtitle="Real readiness derived from demonstrated skills, verified assessments, linked projects, unique coding solutions, and logged study hours."
        shadow="pink"
        right={<ClapperBadge scene={month.shortName.toUpperCase()} take={`W${week.weekNumber}`} />}
      />

      {/* Readiness Hero Trio */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <PlannerCard tone="yellow" tape="sky" tapePosition="left" className="space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-charcoal">
            <Target className="h-4 w-4 text-deep-green" /> Overall career progress
          </p>
          <p className="font-display text-4xl font-bold text-charcoal tabular-nums">
            {metrics.overallCareerPct}%
          </p>
          <ProgressBar value={metrics.overallCareerPct} max={100} color="green" showValue={false} />
          <p className="text-xs text-ink-secondary">
            75% AI Engineer readiness + 25% TCS NQT readiness
          </p>
        </PlannerCard>

        <PlannerCard tone="mint" tape="pink" tapePosition="center" className="space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-charcoal">
            <Award className="h-4 w-4 text-deep-green" /> AI Engineer readiness
          </p>
          <p className="font-display text-4xl font-bold text-charcoal tabular-nums">
            {metrics.aiReadinessPct}%
          </p>
          <ProgressBar value={metrics.aiReadinessPct} max={100} color="sky" showValue={false} />
          <p className="text-[11px] text-ink-secondary">
            35% skills · 25% assessments · 25% linked projects · 15% roadmap
          </p>
        </PlannerCard>

        <PlannerCard tone="coral" tape="yellow" tapePosition="right" className="space-y-3">
          <p className="text-xs font-medium text-charcoal">TCS NQT readiness</p>
          <p className="font-display text-4xl font-bold text-charcoal tabular-nums">
            {metrics.nqtAttemptsCount > 0 ? `${metrics.nqtReadinessPct}%` : "0%"}
          </p>
          <ProgressBar value={metrics.nqtReadinessPct} max={100} color="pink" showValue={false} />
          <p className="text-xs text-ink-secondary tabular-nums">
            {metrics.nqtAttemptsCount} attempt(s) · avg {metrics.nqtAvgPct}%
          </p>
        </PlannerCard>
      </section>

      {/* Core Metric Strip */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <PlannerCard soft tone="paper">
          <p className="text-xs text-ink-muted">Total study hours</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {metrics.totalStudyHours}h
          </p>
          <p className="text-[11px] text-ink-secondary tabular-nums">
            {metrics.activeDaysCount} active day(s)
          </p>
        </PlannerCard>

        <PlannerCard soft tone="paper">
          <p className="flex items-center gap-1 text-xs text-ink-muted">
            <Code2 className="h-3.5 w-3.5" /> Coding solved
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {metrics.uniqueLeetCodeSolved}
          </p>
          <p className="text-[11px] text-ink-secondary tabular-nums">
            E:{metrics.leetcodeByDifficulty.Easy} M:{metrics.leetcodeByDifficulty.Medium} H:
            {metrics.leetcodeByDifficulty.Hard}
          </p>
        </PlannerCard>

        <PlannerCard soft tone="paper">
          <p className="flex items-center gap-1 text-xs text-ink-muted">
            <FolderGit2 className="h-3.5 w-3.5" /> Projects completed
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {metrics.projectsCompleted}/{metrics.projectsTotal}
          </p>
          <p className="text-[11px] text-ink-secondary tabular-nums">
            {metrics.projectsWithEvidence} with repo/demo link
          </p>
        </PlannerCard>

        <PlannerCard soft tone="paper">
          <p className="flex items-center gap-1 text-xs text-ink-muted">
            <Flame className="h-3.5 w-3.5" /> Consistency
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {metrics.currentStreak}d
          </p>
          <p className="text-[11px] text-ink-secondary tabular-nums">
            {metrics.consistencyPct}% of 365 days
          </p>
        </PlannerCard>
      </section>

      {/* Domain Progress & Active Focus */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="paper" className="lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold italic text-charcoal">
              AI domain skill levels
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("skills")}
              className="inline-flex items-center gap-1 text-xs font-medium text-deep-green hover:underline"
            >
              Update skills <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {metrics.domainProgress.map((item) => (
              <ProgressBar
                key={item.label}
                value={item.pct}
                max={100}
                color={item.pct >= 80 ? "green" : item.pct >= 50 ? "sky" : "yellow"}
                label={item.label}
              />
            ))}
          </div>
        </PlannerCard>

        <PlannerCard tone="sky" className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div>
            <p className="font-hand text-sm text-deep-green">Active roadmap chapter</p>
            <h2 className="mt-1 font-display text-2xl font-bold italic text-charcoal">
              {month.monthName}: {month.title}
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              Week {week.weekNumber}: <strong>{week.title}</strong>
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              Milestone: {month.finalMilestone}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="planner-btn bg-paper px-3.5 py-2 text-xs text-charcoal"
            >
              Annual Roadmap
            </button>
            <button
              type="button"
              onClick={() => onNavigate("progress")}
              className="planner-btn bg-yellow px-3.5 py-2 text-xs text-charcoal"
            >
              Analytics & AI Analyst
            </button>
          </div>
        </PlannerCard>
      </section>
    </div>
  );
}
