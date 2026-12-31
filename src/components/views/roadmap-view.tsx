"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Code2,
  FolderGit2,
  Flag,
  RotateCcw,
  Target,
} from "lucide-react";
import {
  ANNUAL_2027_ROADMAP,
  NQT_YEAR_PLAN,
  getMonthById,
  getNqtPhaseForMonth,
} from "@/lib/annual-roadmap";
import { useCompanion } from "@/components/companion-provider";
import {
  ClapperBadge,
  PlannerCard,
  ProgressBar,
  SectionHeading,
} from "@/components/planner-ui";
import type { AppSection } from "@/components/app-shell";
import type { RoadmapMonthPlan, RoadmapStatus } from "@/types/companion";
import { cn, getPastelBgClass } from "@/lib/utils";

interface RoadmapViewProps {
  onNavigate: (section: AppSection) => void;
}

const STATUS_META: Record<
  RoadmapStatus,
  { label: string; bg: string; border: string }
> = {
  not_started: { label: "Not started", bg: "bg-cream", border: "border-charcoal/30" },
  in_progress: { label: "In progress", bg: "bg-yellow-soft", border: "border-charcoal" },
  completed: { label: "Completed", bg: "bg-mint-soft", border: "border-deep-green" },
  needs_revision: { label: "Needs revision", bg: "bg-pink-soft", border: "border-charcoal" },
};

export function RoadmapView({ onNavigate }: RoadmapViewProps) {
  const { db, updateRoadmap, notify } = useCompanion();
  const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);

  if (!db) return null;

  const { roadmap } = db;
  const activeMonth = getMonthById(roadmap.activeMonthId);

  const countTopics = (month: RoadmapMonthPlan) => {
    const keys = month.weeks.flatMap((w) => w.topics.map((t) => `${w.id}:${t}`));
    const done = keys.filter((k) => roadmap.topicCompleted[k]).length;
    return { done, total: keys.length };
  };

  const totalYearTopics = ANNUAL_2027_ROADMAP.reduce(
    (acc, m) => acc + countTopics(m).total,
    0
  );
  const doneYearTopics = ANNUAL_2027_ROADMAP.reduce(
    (acc, m) => acc + countTopics(m).done,
    0
  );
  const completedMonths = ANNUAL_2027_ROADMAP.filter(
    (m) => (roadmap.monthStatuses[m.id] ?? "not_started") === "completed"
  ).length;

  // Detailed Monthly View
  if (selectedMonthId) {
    const month = getMonthById(selectedMonthId);
    const monthStatus = roadmap.monthStatuses[month.id] ?? "not_started";
    const monthCounts = countTopics(month);
    const nqtPhase = getNqtPhaseForMonth(month.monthNumber);

    const setStatus = async (status: RoadmapStatus) => {
      const ok = await updateRoadmap({ monthStatus: { id: month.id, status } });
      if (ok) notify(`${month.monthName} marked ${STATUS_META[status].label.toLowerCase()}`);
    };

    const setActiveWeek = async (weekId: string, weekTitle: string) => {
      const ok = await updateRoadmap({
        activeMonthId: month.id,
        activeWeekId: weekId,
      });
      if (ok) notify(`Active focus set: ${month.monthName} — ${weekTitle}`);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedMonthId(null)}
            className="planner-btn bg-cream px-3.5 py-2 text-sm text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" /> Back to 12-month timeline
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(STATUS_META) as RoadmapStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => void setStatus(st)}
                className={cn(
                  "rounded-lg border-2 px-3 py-1.5 text-xs font-medium transition-colors",
                  monthStatus === st
                    ? cn(STATUS_META[st].bg, "border-charcoal shadow-[2px_2px_0_0_#242027]")
                    : "border-charcoal/20 bg-paper text-ink-muted hover:bg-cream"
                )}
              >
                {STATUS_META[st].label}
              </button>
            ))}
          </div>
        </div>

        <PlannerCard
          tone={month.color}
          tape={month.color === "pink" ? "yellow" : "pink"}
          tapePosition="left"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-hand text-base text-deep-green">
                Month {String(month.monthNumber).padStart(2, "0")} of 12 · 2027 Plan
              </p>
              <h1 className="font-display text-3xl font-bold italic text-charcoal sm:text-4xl">
                {month.monthName} — {month.title}
              </h1>
              <p className="mt-1.5 text-sm text-charcoal/85">{month.objective}</p>
            </div>
            <div className="w-full sm:w-56">
              <ProgressBar
                value={monthCounts.done}
                max={monthCounts.total}
                color="green"
                label={`${monthCounts.done}/${monthCounts.total} topics checked`}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate("academy")}
              className="planner-btn bg-paper px-3 py-1.5 text-xs text-charcoal"
            >
              <BookOpen className="h-3.5 w-3.5" /> Study in Academy
            </button>
            <button
              type="button"
              onClick={() => onNavigate("planner")}
              className="planner-btn bg-paper px-3 py-1.5 text-xs text-charcoal"
            >
              <CalendarCheck2 className="h-3.5 w-3.5" /> Daily Planner
            </button>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="planner-btn bg-paper px-3 py-1.5 text-xs text-charcoal"
            >
              <FolderGit2 className="h-3.5 w-3.5" /> Project Studio
            </button>
          </div>
        </PlannerCard>

        {/* Four Weekly Learning Plans */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {month.weeks.map((week) => {
            const wStatus = roadmap.weekStatuses[week.id] ?? "not_started";
            const isActiveWeek = roadmap.activeWeekId === week.id;
            return (
              <PlannerCard
                soft
                key={week.id}
                tone={isActiveWeek ? "yellow" : "paper"}
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-hand text-sm text-deep-green">
                        Week {week.weekNumber}
                        {isActiveWeek ? " · Active focus" : ""}
                      </p>
                      <h2 className="font-display text-xl font-bold italic text-charcoal">
                        {week.title}
                      </h2>
                    </div>
                    <select
                      aria-label={`Week ${week.weekNumber} status`}
                      value={wStatus}
                      onChange={(e) =>
                        void updateRoadmap({
                          weekStatus: {
                            id: week.id,
                            status: e.target.value as RoadmapStatus,
                          },
                        })
                      }
                      className={cn(
                        "rounded-lg border px-2 py-1 text-[11px] font-medium text-charcoal",
                        STATUS_META[wStatus].bg,
                        STATUS_META[wStatus].border
                      )}
                    >
                      {(Object.keys(STATUS_META) as RoadmapStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Interactive topic checklist */}
                  <ul className="space-y-1.5">
                    {week.topics.map((topic) => {
                      const key = `${week.id}:${topic}`;
                      const checked = Boolean(roadmap.topicCompleted[key]);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() =>
                              void updateRoadmap({
                                topicToggle: { key, completed: !checked },
                              })
                            }
                            className="flex w-full items-start gap-2 rounded-lg border border-charcoal/20 bg-paper px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-cream"
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-charcoal/40" />
                            )}
                            <span
                              className={
                                checked ? "text-ink-muted line-through" : "text-charcoal"
                              }
                            >
                              {topic}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="space-y-2 rounded-xl border border-dashed border-charcoal/30 bg-cream/70 p-3 text-xs">
                    <p className="text-charcoal">
                      <span className="font-medium">Practical exercise:</span>{" "}
                      <span className="text-ink-secondary">{week.practicalExercise}</span>
                    </p>
                    <p className="flex items-start gap-1.5 text-charcoal">
                      <Code2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-deep-green" />
                      <span>
                        <span className="font-medium">Coding practice:</span>{" "}
                        <span className="text-ink-secondary">{week.codingPractice}</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-charcoal/20 pt-3">
                  <button
                    type="button"
                    disabled={isActiveWeek}
                    onClick={() => void setActiveWeek(week.id, week.title)}
                    className="planner-btn bg-sky px-3 py-1.5 text-xs text-charcoal"
                  >
                    <Target className="h-3.5 w-3.5" />
                    {isActiveWeek ? "Current week" : "Set as active week"}
                  </button>
                </div>
              </PlannerCard>
            );
          })}
        </section>

        {/* Month Outcomes, Milestone, Assessment & Parallel NQT */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PlannerCard soft tone="mint">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold italic text-charcoal">
              <Flag className="h-4 w-4" /> Milestone & Assessment
            </h3>
            <p className="mt-2 text-xs text-charcoal">
              <strong>Final milestone:</strong> {month.finalMilestone}
            </p>
            <p className="mt-1.5 text-xs text-charcoal">
              <strong>Assessment:</strong> {month.assessment}
            </p>
            <p className="mt-1.5 text-xs text-ink-secondary">
              <strong className="text-charcoal">Expected outcome:</strong> {month.expectedOutcome}
            </p>
          </PlannerCard>

          <PlannerCard soft tone="pink">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold italic text-charcoal">
              <RotateCcw className="h-4 w-4" /> Revision & Parallel TCS NQT
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-charcoal">
              {month.revisionGoals.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <div className="mt-3 rounded-lg border border-charcoal/30 bg-paper p-2.5 text-xs">
              <p className="flex items-center gap-1.5 font-medium text-charcoal">
                <ClipboardCheck className="h-3.5 w-3.5 text-deep-green" />
                TCS NQT ({nqtPhase.label})
              </p>
              <p className="mt-1 text-ink-secondary">{nqtPhase.focus.join(" · ")}</p>
            </div>
          </PlannerCard>
        </section>
      </div>
    );
  }

  // Year Overview (12-Month Timeline)
  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Single source of truth · Jan – Dec 2027"
        title="2027 Annual Roadmap"
        subtitle="Select any month to open its four weekly learning plans, topic checklist, practical exercises, assessment, and parallel TCS NQT focus."
        shadow="yellow"
        right={
          <ClapperBadge
            scene="12 MONTHS"
            take={`${completedMonths}/12 DONE`}
          />
        }
      />

      {/* Year Summary Strip */}
      <PlannerCard tone="paper" tape="sky" tapePosition="left">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="font-hand text-sm text-deep-green">Active focus</p>
            <p className="font-display text-xl font-bold italic text-charcoal">
              {activeMonth.monthName}: {activeMonth.title}
            </p>
            <p className="text-xs text-ink-secondary tabular-nums">
              {doneYearTopics} of {totalYearTopics} annual curriculum topics checked off ·{" "}
              {completedMonths} month(s) completed
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center md:w-80">
            <div className="flex-1">
              <ProgressBar
                value={doneYearTopics}
                max={totalYearTopics}
                color="green"
                label="Annual topic progress"
              />
            </div>
            <button
              type="button"
              onClick={() => setSelectedMonthId(activeMonth.id)}
              className="planner-btn shrink-0 bg-yellow px-3.5 py-2 text-xs text-charcoal"
            >
              Open {activeMonth.shortName} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </PlannerCard>

      {/* Interactive 12-Month Timeline Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ANNUAL_2027_ROADMAP.map((month) => {
          const status = roadmap.monthStatuses[month.id] ?? "not_started";
          const counts = countTopics(month);
          const isCurrent = roadmap.activeMonthId === month.id;

          return (
            <button
              key={month.id}
              type="button"
              onClick={() => setSelectedMonthId(month.id)}
              className={cn(
                "group flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition-transform duration-150 hover:-translate-y-0.5",
                isCurrent
                  ? "border-charcoal bg-yellow-soft shadow-[4px_4px_0_0_#242027]"
                  : cn(
                      "border-charcoal shadow-[2px_3px_0_0_#242027]",
                      getPastelBgClass(month.color)
                    )
              )}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-medium text-charcoal/80 tabular-nums">
                    {String(month.monthNumber).padStart(2, "0")} · {month.monthName}
                  </span>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] font-medium text-charcoal",
                      STATUS_META[status].bg,
                      STATUS_META[status].border
                    )}
                  >
                    {STATUS_META[status].label}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold italic text-charcoal">
                  {month.title}
                </h2>
                <p className="line-clamp-2 text-xs text-ink-secondary">{month.objective}</p>
              </div>

              <div className="mt-4 space-y-2 border-t border-dashed border-charcoal/25 pt-3">
                <ProgressBar
                  value={counts.done}
                  max={counts.total}
                  color="green"
                  showValue={false}
                />
                <div className="flex items-center justify-between text-[11px] text-charcoal">
                  <span className="tabular-nums">
                    {counts.done}/{counts.total} topics
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-deep-green">
                    Open month <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Parallel Year-Long TCS NQT Track Summary */}
      <PlannerCard tone="paper" tape="coral" tapePosition="right">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-hand text-sm text-deep-green">Parallel track (30 min daily)</p>
            <h2 className="font-display text-xl font-bold italic text-charcoal">
              TCS NQT — Year-Long Preparation Plan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("nqt")}
            className="planner-btn bg-coral px-3.5 py-1.5 text-xs text-charcoal"
          >
            Open TCS NQT Centre <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NQT_YEAR_PLAN.map((phase) => (
            <div
              key={phase.id}
              className={cn(
                "rounded-xl border border-charcoal/35 p-3",
                getPastelBgClass(phase.color)
              )}
            >
              <p className="text-xs font-medium text-charcoal">{phase.label}</p>
              <ul className="mt-1.5 space-y-1 text-[11px] text-ink-secondary">
                {phase.focus.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PlannerCard>
    </div>
  );
}
