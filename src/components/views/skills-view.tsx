"use client";

import React, { useState } from "react";
import { Award, Plus, RotateCcw } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { PROFICIENCY_SCORE, computeOverallCareerMetrics } from "@/lib/metrics";
import { PlannerCard, ProgressBar, SectionHeading } from "@/components/planner-ui";
import { cn, getTodayIso } from "@/lib/utils";
import type { SkillProficiency, SkillRecord } from "@/types/companion";

const LEVELS: { value: SkillProficiency; label: string; tone: string }[] = [
  { value: "not_started", label: "Not started", tone: "bg-cream" },
  { value: "learning", label: "Learning", tone: "bg-sky-soft" },
  { value: "practicing", label: "Practicing", tone: "bg-yellow-soft" },
  { value: "proficient", label: "Proficient", tone: "bg-mint-soft" },
  { value: "demonstrated", label: "Demonstrated", tone: "bg-mint" },
];

export function SkillsView() {
  const { db, updateSkill } = useCompanion();
  const [groupFilter, setGroupFilter] = useState<"All" | "Core AI" | "Engineering">("All");

  if (!db) return null;

  const metrics = computeOverallCareerMetrics(db);

  const filtered =
    groupFilter === "All" ? db.skills : db.skills.filter((s) => s.group === groupFilter);

  const demonstratedCount = db.skills.filter(
    (s) => s.proficiency === "demonstrated" || s.proficiency === "proficient"
  ).length;

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Evidence-based mastery"
        title="Skill Tracker"
        subtitle="Track all 10 AI Engineer skills from beginner to demonstrated proficiency. Completing a lesson never automatically marks a skill mastered."
        shadow="mint"
        right={
          <div className="rounded-xl border-2 border-charcoal bg-mint-soft px-3.5 py-2 text-xs font-medium text-charcoal tabular-nums shadow-[2px_2px_0_0_#242027]">
            <Award className="mr-1.5 inline h-4 w-4 text-deep-green" />
            {demonstratedCount}/{db.skills.length} proficient or demonstrated
          </div>
        }
      />

      <PlannerCard tone="mint" tape="yellow" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Learning time invested</p>
            <h2 className="font-display text-3xl font-bold italic text-charcoal tabular-nums">
              {metrics.totalStudyHours.toFixed(1)} hours
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Your completed Python roadmap topics, accepted LeetCode problems and manually logged sessions.
            </p>
          </div>
          <div className="rounded-xl border-2 border-charcoal bg-paper px-4 py-2 text-right">
            <p className="text-[10px] uppercase tracking-wide text-ink-secondary">Skills at proficient level</p>
            <p className="text-xl font-bold text-charcoal">{demonstratedCount}/{db.skills.length}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Completed roadmap</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.estimatedRoadmapHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">{metrics.roadmapTopicsDone} topics × 30 min</p>
          </div>
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Accepted LeetCode</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.estimatedLeetCodeHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">{metrics.uniqueLeetCodeSolved} unique problems × 45 min</p>
          </div>
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Manually logged</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.loggedStudyHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">Time entered in your study log</p>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          These are approximate learning-time credits, not stopwatch records. Skill proficiency is tracked separately and is not automatically increased by hours.
        </p>
      </PlannerCard>

      <PlannerCard soft tone="paper" className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Skill growth percentage</p>
          <h2 className="mt-1 font-display text-xl font-bold italic text-charcoal">How your proficiency is measured</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            Each percentage represents an evidence-based proficiency level. It is not course completion or study time, and it only changes when you update a skill level using your learning, assessments and practical work as evidence.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {LEVELS.map((level) => (
            <div key={level.value} className="rounded-xl border border-charcoal/25 bg-paper px-3 py-2">
              <p className="text-xs font-medium text-charcoal">{level.label}</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-deep-green">{PROFICIENCY_SCORE[level.value]}%</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          Learning = 25%, Practicing = 50%, Proficient = 80%, Demonstrated = 100%. Not started = 0%. Your overall skill growth is the average of the 10 skill percentages.
        </p>
      </PlannerCard>

      <div className="flex flex-wrap gap-2">
        {(["All", "Core AI", "Engineering"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroupFilter(g)}
            className={cn(
              "planner-btn px-3.5 py-1.5 text-xs text-charcoal",
              groupFilter === g ? "bg-yellow" : "bg-paper"
            )}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((skill) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            onUpdate={(patch) => void updateSkill({ id: skill.id, ...patch })}
          />
        ))}
      </div>
    </div>
  );
}

function SkillCard({
  skill,
  onUpdate,
}: {
  skill: SkillRecord;
  onUpdate: (patch: {
    proficiency?: SkillProficiency;
    practicalNotes?: string;
    addAssessmentScore?: number;
    logRevisionDate?: string;
  }) => void;
}) {
  const [notes, setNotes] = useState(skill.practicalNotes);
  const [scoreInput, setScoreInput] = useState("");
  const score = PROFICIENCY_SCORE[skill.proficiency];
  const avgAssessment =
    skill.assessmentScores.length > 0
      ? Math.round(
          skill.assessmentScores.reduce((a, b) => a + b, 0) / skill.assessmentScores.length
        )
      : null;

  const levelMeta = LEVELS.find((l) => l.value === skill.proficiency) ?? LEVELS[0];

  return (
    <PlannerCard soft tone="paper" className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-[11px] text-deep-green">{skill.group}</span>
          <h2 className="font-display text-xl font-bold italic text-charcoal">{skill.name}</h2>
        </div>
        <select
          aria-label={`${skill.name} proficiency`}
          value={skill.proficiency}
          onChange={(e) => onUpdate({ proficiency: e.target.value as SkillProficiency })}
          className={cn(
            "rounded-lg border-2 border-charcoal px-2.5 py-1 text-xs font-medium text-charcoal",
            levelMeta.tone
          )}
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <ProgressBar value={score} max={100} color="green" label="Demonstrated level" />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
        <span className="tabular-nums">
          Assessments:{" "}
          <strong className="text-charcoal">
            {avgAssessment !== null ? `${avgAssessment}% (${skill.assessmentScores.length})` : "None"}
          </strong>
        </span>
        <span className="tabular-nums">
          Revisions: <strong className="text-charcoal">{skill.revisionDates.length}</strong>
          {skill.revisionDates[0] ? ` (last ${skill.revisionDates[0]})` : ""}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          min={0}
          max={100}
          value={scoreInput}
          onChange={(e) => setScoreInput(e.target.value)}
          placeholder="Add score %"
          aria-label={`Add assessment score for ${skill.name}`}
          className="planner-input w-28 px-2.5 py-1.5 text-xs tabular-nums"
        />
        <button
          type="button"
          onClick={() => {
            const num = Number(scoreInput);
            if (!scoreInput || Number.isNaN(num) || num < 0 || num > 100) return;
            onUpdate({ addAssessmentScore: Math.round(num) });
            setScoreInput("");
          }}
          className="planner-btn bg-sky px-2.5 py-1.5 text-xs text-charcoal"
        >
          <Plus className="h-3.5 w-3.5" /> Score
        </button>
        <button
          type="button"
          onClick={() => onUpdate({ logRevisionDate: getTodayIso() })}
          className="planner-btn ml-auto bg-pink px-2.5 py-1.5 text-xs text-charcoal"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Log revision
        </button>
      </div>

      <div className="space-y-1.5">
        <label className="block text-[11px] font-medium text-ink-secondary">
          Practical experience & evidence (projects, exercises, repos)
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Document real evidence showing why you are at this level..."
          className="planner-input w-full px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => onUpdate({ practicalNotes: notes })}
          className="planner-btn bg-cream px-3 py-1 text-[11px] text-charcoal"
        >
          Save evidence
        </button>
      </div>
    </PlannerCard>
  );
}
