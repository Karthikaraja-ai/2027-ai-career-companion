"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Play, Settings2 } from "lucide-react";
import { NQT_QUESTION_BANK, NQT_TOPIC_GROUPS } from "@/lib/nqt-data";
import { NQT_YEAR_PLAN } from "@/lib/annual-roadmap";
import { useCompanion } from "@/components/companion-provider";
import { PlannerCard, ProgressBar, SectionHeading } from "@/components/planner-ui";
import { cn, getPastelBgClass } from "@/lib/utils";

type AreaFilter =
  | "All"
  | "Quantitative Aptitude"
  | "Logical Reasoning"
  | "Verbal Ability"
  | "Programming & Coding";

export function NqtView() {
  const { db, saveAssessmentResult, saveNqtConfig } = useCompanion();
  const [tab, setTab] = useState<"practice" | "syllabus" | "routine" | "config">("practice");
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("All");

  // Timed quiz state
  const [quizRunning, setQuizRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Exam pattern config state
  const [configName, setConfigName] = useState("");
  const [configNotes, setConfigNotes] = useState("");

  useEffect(() => {
    if (db) {
      setConfigName(db.nqtConfig.examName);
      setConfigNotes(db.nqtConfig.notes);
    }
  }, [db]);

  useEffect(() => {
    if (!quizRunning || submitted) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [quizRunning, submitted]);

  const nqtStats = useMemo(() => {
    if (!db) return { attempts: [], avgAccuracy: 0, weakCounts: [] as [string, number][] };
    const attempts = db.assessmentResults.filter((r) => r.scope === "nqt");
    const avgAccuracy =
      attempts.length > 0
        ? Math.round(attempts.reduce((acc, r) => acc + r.accuracy, 0) / attempts.length)
        : 0;
    const map = new Map<string, number>();
    for (const r of attempts) {
      for (const t of r.weakTopics) {
        map.set(t, (map.get(t) ?? 0) + 1);
      }
    }
    const weakCounts = Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { attempts, avgAccuracy, weakCounts };
  }, [db]);

  if (!db) return null;

  const activeQuestions =
    areaFilter === "All"
      ? NQT_QUESTION_BANK
      : NQT_QUESTION_BANK.filter((q) => q.area === areaFilter);

  const startPractice = () => {
    setAnswers({});
    setSubmitted(false);
    setElapsedSec(0);
    setQuizRunning(true);
  };

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    setQuizRunning(false);
    const score = activeQuestions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const weakTopics = Array.from(
      new Set(
        activeQuestions
          .filter((q) => answers[q.id] !== q.correctIndex)
          .map((q) => q.topicTag)
      )
    );
    await saveAssessmentResult({
      scope: "nqt",
      refId: areaFilter.toLowerCase().replace(/\s+/g, "-"),
      title: `TCS NQT: ${areaFilter} Practice`,
      score,
      total: activeQuestions.length,
      durationSeconds: elapsedSec,
      weakTopics,
    });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Separate parallel track · 30 min daily"
        title="TCS NQT Preparation Centre"
        subtitle="Practice aptitude, reasoning, verbal, and coding with timed tracking, weakness analysis, and a configurable exam pattern."
        shadow="yellow"
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <PlannerCard soft tone="sky">
          <p className="text-xs text-ink-secondary">Average accuracy</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {nqtStats.attempts.length > 0 ? `${nqtStats.avgAccuracy}%` : "—"}
          </p>
          <ProgressBar value={nqtStats.avgAccuracy} max={100} color="green" showValue={false} />
        </PlannerCard>
        <PlannerCard soft tone="mint">
          <p className="text-xs text-ink-secondary">Practice attempts saved</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {nqtStats.attempts.length}
          </p>
          <p className="text-xs text-ink-muted">Across all 4 NQT areas</p>
        </PlannerCard>
        <PlannerCard soft tone="pink">
          <p className="text-xs text-ink-secondary">Weak topics detected</p>
          {nqtStats.weakCounts.length === 0 ? (
            <p className="mt-1 text-xs text-ink-muted">Complete a practice quiz to detect gaps.</p>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {nqtStats.weakCounts.map(([topic, count]) => (
                <span
                  key={topic}
                  className="rounded-md border border-charcoal/40 bg-paper px-2 py-0.5 text-[11px] text-charcoal tabular-nums"
                >
                  {topic} ({count})
                </span>
              ))}
            </div>
          )}
        </PlannerCard>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["practice", "Timed Practice & Mock"],
            ["syllabus", "Topic Syllabus"],
            ["routine", "Year-Long Plan"],
            ["config", "Exam Pattern Config"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "planner-btn px-3.5 py-2 text-xs sm:text-sm text-charcoal",
              tab === id ? "bg-yellow" : "bg-paper"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "practice" && (
        <PlannerCard tone="paper" tape="coral" tapePosition="left">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-charcoal/25 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  "All",
                  "Quantitative Aptitude",
                  "Logical Reasoning",
                  "Verbal Ability",
                  "Programming & Coding",
                ] as const
              ).map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    setAreaFilter(area);
                    setQuizRunning(false);
                    setSubmitted(false);
                    setAnswers({});
                  }}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs transition-colors",
                    areaFilter === area
                      ? "border-charcoal bg-sky font-medium text-charcoal"
                      : "border-charcoal/25 bg-cream text-ink-secondary hover:bg-cream-dark"
                  )}
                >
                  {area}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-lg border border-charcoal bg-cream px-2.5 py-1 font-mono-code text-xs tabular-nums">
                <Clock className="h-3.5 w-3.5" /> {formatTimer(elapsedSec)}
              </span>
              {!quizRunning && (
                <button
                  type="button"
                  onClick={startPractice}
                  className="planner-btn bg-mint px-3.5 py-1.5 text-xs text-charcoal"
                >
                  <Play className="h-3.5 w-3.5" /> {submitted ? "Retry drill" : "Start timed drill"}
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {activeQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-charcoal/25 bg-cream/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <span>
                    {q.area} · {q.topicTag}
                  </span>
                  <span className="tabular-nums">Q{idx + 1}</span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-charcoal">{q.question}</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const isCorrect = submitted && oi === q.correctIndex;
                    const isWrong = submitted && selected && oi !== q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className={cn(
                          "rounded-lg border-2 px-3 py-2 text-left text-xs transition-colors",
                          isCorrect
                            ? "border-charcoal bg-mint"
                            : isWrong
                              ? "border-charcoal bg-coral-soft"
                              : selected
                                ? "border-charcoal bg-yellow-soft font-medium"
                                : "border-charcoal/20 bg-paper hover:bg-cream"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="mt-2 text-xs text-ink-secondary">
                    <strong className="text-charcoal">Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {!submitted && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={Object.keys(answers).length === 0}
                onClick={handleSubmitQuiz}
                className="planner-btn bg-yellow px-5 py-2 text-sm text-charcoal"
              >
                <CheckCircle2 className="h-4 w-4" /> Submit & analyze
              </button>
            </div>
          )}
        </PlannerCard>
      )}

      {tab === "syllabus" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {NQT_TOPIC_GROUPS.map((group) => (
            <PlannerCard soft key={group.area} className={getPastelBgClass(group.color)}>
              <h2 className="font-display text-xl font-bold italic text-charcoal">{group.area}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-lg border border-charcoal/40 bg-paper px-2.5 py-1 text-xs text-charcoal"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </PlannerCard>
          ))}
        </div>
      )}

      {tab === "routine" && (
        <PlannerCard tone="paper" tape="sky" tapePosition="center">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            TCS NQT — January to December 2027 Plan
          </h2>
          <p className="mt-1 text-xs text-ink-secondary">
            30 minutes daily alongside your primary AI roadmap. Kept separate so you can adjust pacing anytime.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NQT_YEAR_PLAN.map((phase) => (
              <div
                key={phase.id}
                className={cn(
                  "rounded-xl border-2 border-charcoal/30 p-3.5",
                  getPastelBgClass(phase.color)
                )}
              >
                <p className="font-display text-base font-bold italic text-charcoal">
                  {phase.label}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-charcoal">
                  {phase.focus.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </PlannerCard>
      )}

      {tab === "config" && (
        <PlannerCard tone="paper">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold italic text-charcoal">
            <Settings2 className="h-5 w-5" /> Configurable TCS NQT Exam Pattern
          </h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Edit exam details if TCS updates its official pattern.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="nqt-name" className="block text-xs font-medium text-charcoal">
                Exam pattern label
              </label>
              <input
                id="nqt-name"
                type="text"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nqt-notes" className="block text-xs font-medium text-charcoal">
                Notes
              </label>
              <input
                id="nqt-notes"
                type="text"
                value={configNotes}
                onChange={(e) => setConfigNotes(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-charcoal text-charcoal">
                  <th className="py-2 pr-3">Section</th>
                  <th className="py-2 pr-3">Part</th>
                  <th className="py-2 pr-3 text-right">Questions</th>
                  <th className="py-2 text-right">Minutes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-charcoal/20">
                {db.nqtConfig.sections.map((sec) => (
                  <tr key={sec.name}>
                    <td className="py-2 pr-3 font-medium text-charcoal">{sec.name}</td>
                    <td className="py-2 pr-3 text-ink-secondary">{sec.part}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{sec.questions}</td>
                    <td className="py-2 text-right tabular-nums">{sec.durationMinutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() =>
              void saveNqtConfig({
                ...db.nqtConfig,
                examName: configName.trim() || db.nqtConfig.examName,
                notes: configNotes.trim(),
                lastUpdated: new Date().toISOString().slice(0, 10),
              })
            }
            className="planner-btn mt-4 bg-mint px-4 py-2 text-xs text-charcoal"
          >
            Save exam configuration
          </button>
        </PlannerCard>
      )}
    </div>
  );
}
