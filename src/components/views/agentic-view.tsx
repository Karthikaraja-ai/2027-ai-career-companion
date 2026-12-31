"use client";

import React, { useState } from "react";
import { Bot, CheckCircle2, Code2, Layers, Rocket } from "lucide-react";
import { AGENTIC_MODULES } from "@/lib/agentic-data";
import { useCompanion } from "@/components/companion-provider";
import { PlannerCard, ProgressBar, SectionHeading } from "@/components/planner-ui";
import { cn, getPastelBgClass } from "@/lib/utils";

export function AgenticView() {
  const { db, saveAgenticProgress, saveAssessmentResult } = useCompanion();
  const [selectedId, setSelectedId] = useState(AGENTIC_MODULES[0].id);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");

  if (!db) return null;

  const active = AGENTIC_MODULES.find((m) => m.id === selectedId) ?? AGENTIC_MODULES[0];
  const progress = db.agenticProgress[active.id];
  const completedCount = AGENTIC_MODULES.filter((m) => db.agenticProgress[m.id]?.completed).length;

  const selectModule = (id: string) => {
    setSelectedId(id);
    setQuizChoice(null);
    setQuizChecked(false);
    setNotesDraft(db.agenticProgress[id]?.notes ?? "");
  };

  const handleCheckQuiz = async () => {
    if (quizChoice === null) return;
    setQuizChecked(true);
    const correct = quizChoice === active.quiz.correctIndex;
    const score = correct ? 100 : 0;
    await saveAgenticProgress({
      moduleId: active.id,
      quizScore: score,
    });
    await saveAssessmentResult({
      scope: "agentic",
      refId: active.id,
      title: `Agentic Lab: ${active.title}`,
      score: correct ? 1 : 0,
      total: 1,
      durationSeconds: 0,
      weakTopics: correct ? [] : [active.quiz.topicTag],
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Specialization track · Sep – Oct 2027"
        title="Agentic AI Specialization Lab"
        subtitle="16 progressive modules from LLM foundations to multi-agent systems, evaluations, guardrails, and deployment."
        shadow="mint"
      />

      <PlannerCard tone="mint" tape="yellow" tapePosition="right">
        <ProgressBar
          value={completedCount}
          max={AGENTIC_MODULES.length}
          color="green"
          label={`Roadmap progress: ${completedCount} of ${AGENTIC_MODULES.length} modules completed`}
        />
      </PlannerCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Visual Roadmap Selector */}
        <div className="space-y-2 lg:col-span-5">
          <p className="font-hand text-base text-charcoal">Visual learning roadmap</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {AGENTIC_MODULES.map((mod) => {
              const isSelected = mod.id === active.id;
              const isDone = db.agenticProgress[mod.id]?.completed;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => selectModule(mod.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm transition-colors",
                    isSelected
                      ? cn("border-charcoal shadow-[2px_3px_0_0_#242027]", getPastelBgClass(mod.color))
                      : "border-charcoal/20 bg-paper hover:bg-cream"
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-charcoal bg-paper font-mono-code text-xs font-medium text-charcoal tabular-nums">
                    {String(mod.number).padStart(2, "0")}
                  </span>
                  <span className="flex-1 truncate font-medium text-charcoal">{mod.title}</span>
                  {isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-deep-green" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Module Workspace */}
        <div className="space-y-4 lg:col-span-7">
          <PlannerCard tone="paper" tape="pink" tapePosition="left">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-hand text-sm text-deep-green">
                  Module {String(active.number).padStart(2, "0")} of 16
                </p>
                <h2 className="font-display text-2xl font-bold italic text-charcoal">
                  {active.title}
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">{active.summary}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void saveAgenticProgress({
                    moduleId: active.id,
                    completed: !progress?.completed,
                  })
                }
                className={cn(
                  "planner-btn px-3.5 py-2 text-xs text-charcoal",
                  progress?.completed ? "bg-mint" : "bg-yellow"
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                {progress?.completed ? "Completed" : "Mark complete"}
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl border border-charcoal/25 bg-cream p-3.5">
                <h3 className="flex items-center gap-1.5 font-medium text-charcoal">
                  <Bot className="h-4 w-4" /> Core theory
                </h3>
                <p className="mt-1.5 leading-relaxed text-ink-secondary">{active.theory}</p>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 font-medium text-charcoal">
                  <Layers className="h-4 w-4" /> Architecture notes
                </h3>
                <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {active.architecturePoints.map((pt) => (
                    <li
                      key={pt}
                      className="rounded-lg border border-charcoal/25 bg-sky-soft/70 px-3 py-2 text-xs text-charcoal"
                    >
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 font-medium text-charcoal">
                  <Code2 className="h-4 w-4" /> Practical pattern
                </h3>
                <pre className="mt-2 overflow-x-auto rounded-xl border-2 border-charcoal bg-charcoal p-3.5 font-mono-code text-xs text-cream">
                  <code>{active.codeSnippet}</code>
                </pre>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-charcoal/25 bg-yellow-soft/70 p-3">
                  <p className="text-xs font-medium text-charcoal">Hands-on exercise</p>
                  <p className="mt-1 text-xs text-ink-secondary">{active.exercise}</p>
                </div>
                <div className="rounded-xl border border-charcoal/25 bg-mint-soft/80 p-3">
                  <p className="flex items-center gap-1 text-xs font-medium text-charcoal">
                    <Rocket className="h-3.5 w-3.5" /> Mini-project
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">{active.miniProject}</p>
                </div>
              </div>

              <p className="text-xs text-ink-muted">
                <strong className="text-charcoal">Real-world application:</strong> {active.realWorldUse}
              </p>
            </div>
          </PlannerCard>

          {/* Module Quick Quiz */}
          <PlannerCard soft tone="yellow">
            <h3 className="font-display text-lg font-bold italic text-charcoal">
              Concept check quiz
            </h3>
            <p className="mt-1.5 text-sm text-charcoal">{active.quiz.question}</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {active.quiz.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setQuizChoice(idx);
                    setQuizChecked(false);
                  }}
                  className={cn(
                    "rounded-xl border-2 px-3 py-2 text-left text-xs transition-colors",
                    quizChoice === idx
                      ? "border-charcoal bg-paper font-medium"
                      : "border-charcoal/25 bg-cream hover:bg-paper"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={quizChoice === null}
              onClick={handleCheckQuiz}
              className="planner-btn mt-3 bg-sky px-4 py-1.5 text-xs text-charcoal"
            >
              Submit answer
            </button>
            {quizChecked && (
              <p className="mt-2 text-xs text-charcoal">
                {quizChoice === active.quiz.correctIndex ? "Correct — " : "Review — "}
                {active.quiz.explanation}
              </p>
            )}
          </PlannerCard>

          {/* Personal Module Notes */}
          <PlannerCard soft tone="paper">
            <label htmlFor="agentic-notes" className="block font-display text-lg font-bold italic text-charcoal">
              My module notes
            </label>
            <textarea
              id="agentic-notes"
              rows={3}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write down key architecture ideas or questions for this module..."
              className="planner-input mt-2 w-full px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                void saveAgenticProgress({
                  moduleId: active.id,
                  notes: notesDraft,
                })
              }
              className="planner-btn mt-2 bg-mint px-3.5 py-1.5 text-xs text-charcoal"
            >
              Save notes
            </button>
          </PlannerCard>
        </div>
      </div>
    </div>
  );
}
