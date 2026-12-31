"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Lock,
  RotateCcw,
} from "lucide-react";
import { ACADEMY_SUBJECTS, getLessonsBySubject } from "@/lib/curriculum";
import { useCompanion } from "@/components/companion-provider";
import {
  EmptyState,
  PlannerCard,
  ProgressBar,
  SectionHeading,
} from "@/components/planner-ui";
import { cn, getPastelBgClass } from "@/lib/utils";
import type { LessonContent } from "@/types/companion";

const LESSON_STEPS = [
  "Objectives",
  "Introduction",
  "Theory",
  "Simple Explanation",
  "Examples",
  "Terminology",
  "Visual Flow",
  "Code",
  "Line-by-Line",
  "Exercises",
  "Knowledge Check",
  "Final Assessment",
  "Complete",
] as const;

export function AcademyView() {
  const { db, saveLessonProgress, saveAssessmentResult } = useCompanion();
  const [selectedSlug, setSelectedSlug] = useState("python");
  const [activeLesson, setActiveLesson] = useState<LessonContent | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  const [kcAnswer, setKcAnswer] = useState<number | null>(null);
  const [kcChecked, setKcChecked] = useState(false);

  const [finalAnswers, setFinalAnswers] = useState<Record<string, number>>({});
  const [finalSubmitted, setFinalSubmitted] = useState(false);

  if (!db) return null;

  const subject = ACADEMY_SUBJECTS.find((s) => s.slug === selectedSlug) ?? ACADEMY_SUBJECTS[0];
  const lessons = getLessonsBySubject(selectedSlug);

  const openLesson = (lesson: LessonContent) => {
    setActiveLesson(lesson);
    setStepIdx(0);
    setKcAnswer(null);
    setKcChecked(false);
    setFinalAnswers({});
    setFinalSubmitted(false);
  };

  if (activeLesson) {
    const progress = db.lessonProgress[activeLesson.id];
    const kcCorrect = kcChecked && kcAnswer === activeLesson.knowledgeCheck.correctIndex;

    const finalScoreCount = activeLesson.finalAssessment.reduce(
      (acc, q) => acc + (finalAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const finalTotal = activeLesson.finalAssessment.length;
    const finalPct = finalTotal > 0 ? Math.round((finalScoreCount / finalTotal) * 100) : 100;

    const handleCheckKc = async () => {
      if (kcAnswer === null) return;
      setKcChecked(true);
      const score = kcAnswer === activeLesson.knowledgeCheck.correctIndex ? 100 : 0;
      await saveLessonProgress({
        lessonId: activeLesson.id,
        subjectSlug: activeLesson.subjectSlug,
        knowledgeCheckScore: score,
      });
    };

    const handleSubmitFinal = async () => {
      setFinalSubmitted(true);
      const weak = activeLesson.finalAssessment
        .filter((q) => finalAnswers[q.id] !== q.correctIndex)
        .map((q) => q.topicTag);
      await saveAssessmentResult({
        scope: "lesson",
        refId: activeLesson.id,
        title: `${activeLesson.title} (Final)`,
        score: finalScoreCount,
        total: finalTotal,
        durationSeconds: 0,
        weakTopics: weak,
      });
      await saveLessonProgress({
        lessonId: activeLesson.id,
        subjectSlug: activeLesson.subjectSlug,
        assessmentScore: finalPct,
      });
    };

    const handleCompleteLesson = async () => {
      await saveLessonProgress({
        lessonId: activeLesson.id,
        subjectSlug: activeLesson.subjectSlug,
        completed: true,
        needsRevision: false,
      });
    };

    const handleFlagRevision = async () => {
      await saveLessonProgress({
        lessonId: activeLesson.id,
        subjectSlug: activeLesson.subjectSlug,
        needsRevision: !progress?.needsRevision,
      });
    };

    const canAdvanceFromKc = stepIdx !== 10 || kcCorrect;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="planner-btn bg-cream px-3 py-1.5 text-sm text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {subject.shortTitle}
          </button>
          <button
            type="button"
            onClick={handleFlagRevision}
            className={cn(
              "planner-btn px-3 py-1.5 text-xs text-charcoal",
              progress?.needsRevision ? "bg-pink" : "bg-paper"
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {progress?.needsRevision ? "Flagged for revision" : "Flag for revision"}
          </button>
        </div>

        <PlannerCard tone="yellow" tape="sky" tapePosition="left">
          <p className="font-hand text-sm text-deep-green">
            {activeLesson.moduleTitle} · {activeLesson.estimatedMinutes} min
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold italic text-charcoal sm:text-3xl">
            {activeLesson.title}
          </h1>
          <div className="mt-4">
            <ProgressBar
              value={stepIdx + 1}
              max={LESSON_STEPS.length}
              color="green"
              label={`Step ${stepIdx + 1} of ${LESSON_STEPS.length}: ${LESSON_STEPS[stepIdx]}`}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {LESSON_STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                disabled={idx > 10 && !kcCorrect && !progress?.completed}
                onClick={() => setStepIdx(idx)}
                className={cn(
                  "rounded-lg border px-2 py-1 text-xs transition-colors",
                  idx === stepIdx
                    ? "border-charcoal bg-paper font-medium text-charcoal shadow-[1px_2px_0_0_#242027]"
                    : idx < stepIdx
                      ? "border-charcoal/40 bg-mint-soft text-charcoal"
                      : "border-charcoal/20 bg-cream/60 text-ink-muted",
                  idx > 10 && !kcCorrect && !progress?.completed && "cursor-not-allowed opacity-50"
                )}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>
        </PlannerCard>

        <PlannerCard tone="paper" className="min-h-[260px]">
          {stepIdx === 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Learning objectives</h2>
              <ul className="space-y-2">
                {activeLesson.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-charcoal">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stepIdx === 1 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Concept introduction</h2>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                {activeLesson.introduction}
              </p>
            </div>
          )}

          {stepIdx === 2 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Detailed theory</h2>
              {activeLesson.detailedTheory.map((para) => (
                <p key={para} className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {para}
                </p>
              ))}
            </div>
          )}

          {stepIdx === 3 && (
            <div className="rounded-xl border-2 border-charcoal bg-mint-soft p-4">
              <h2 className="font-display text-xl font-bold italic">Simple explanation</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal sm:text-base">
                {activeLesson.simpleExplanation}
              </p>
            </div>
          )}

          {stepIdx === 4 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Real-world examples</h2>
              <ul className="space-y-2">
                {activeLesson.realWorldExamples.map((ex) => (
                  <li
                    key={ex}
                    className="rounded-lg border border-charcoal/25 bg-cream px-3 py-2 text-sm text-charcoal"
                  >
                    {ex}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stepIdx === 5 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Important terminology</h2>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeLesson.terminology.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-xl border border-charcoal/30 bg-yellow-soft/60 p-3"
                  >
                    <dt className="font-medium text-charcoal">{item.term}</dt>
                    <dd className="mt-1 text-xs text-ink-secondary">{item.meaning}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {stepIdx === 6 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold italic">Visual flow</h2>
              <div className="flex flex-wrap items-center gap-2">
                {activeLesson.visualFlow.map((node, i) => (
                  <React.Fragment key={node}>
                    <div className="rounded-xl border-2 border-charcoal bg-sky-soft px-3.5 py-2 text-sm font-medium text-charcoal shadow-[2px_2px_0_0_#242027]">
                      {i + 1}. {node}
                    </div>
                    {i < activeLesson.visualFlow.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-charcoal" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {stepIdx === 7 && (
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold italic">
                <Code2 className="h-5 w-5" /> {activeLesson.codeExample.title}
              </h2>
              <pre className="overflow-x-auto rounded-xl border-2 border-charcoal bg-charcoal p-4 font-mono-code text-xs leading-relaxed text-cream sm:text-sm">
                <code>{activeLesson.codeExample.code}</code>
              </pre>
            </div>
          )}

          {stepIdx === 8 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Line-by-line explanation</h2>
              <div className="space-y-2">
                {activeLesson.lineByLine.map((row) => (
                  <div
                    key={row.line}
                    className="rounded-lg border border-charcoal/25 bg-cream p-3"
                  >
                    <code className="block font-mono-code text-xs font-medium text-deep-green sm:text-sm">
                      {row.line}
                    </code>
                    <p className="mt-1 text-xs text-ink-secondary sm:text-sm">{row.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stepIdx === 9 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold italic">Practice exercises</h2>
              <p className="text-xs text-ink-muted">
                Try these in your own Python editor before moving to the knowledge check.
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-charcoal">
                {activeLesson.practiceExercises.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ol>
            </div>
          )}

          {stepIdx === 10 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold italic">Interactive knowledge check</h2>
              <p className="text-xs text-ink-secondary">
                Answer correctly before advancing so no fundamental concept gets skipped.
              </p>
              <p className="font-medium text-charcoal">{activeLesson.knowledgeCheck.question}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeLesson.knowledgeCheck.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setKcAnswer(idx);
                      setKcChecked(false);
                    }}
                    className={cn(
                      "rounded-xl border-2 px-3.5 py-2.5 text-left text-sm transition-colors",
                      kcAnswer === idx
                        ? "border-charcoal bg-yellow-soft font-medium"
                        : "border-charcoal/30 bg-cream hover:bg-cream-dark"
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={kcAnswer === null}
                onClick={handleCheckKc}
                className="planner-btn bg-sky px-4 py-2 text-sm text-charcoal"
              >
                Check answer
              </button>
              {kcChecked && (
                <div
                  className={cn(
                    "rounded-xl border-2 border-charcoal p-3 text-sm",
                    kcCorrect ? "bg-mint-soft" : "bg-coral-soft"
                  )}
                >
                  <p className="font-medium text-charcoal">
                    {kcCorrect
                      ? "Correct. You can advance to the final assessment."
                      : "Not quite yet — review the explanation and try again."}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/90">
                    {activeLesson.knowledgeCheck.explanation}
                  </p>
                </div>
              )}
            </div>
          )}

          {stepIdx === 11 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold italic">Final assessment & feedback</h2>
              {activeLesson.finalAssessment.map((q, qi) => (
                <div key={q.id} className="space-y-2 rounded-xl border border-charcoal/25 bg-cream/60 p-3">
                  <p className="text-sm font-medium text-charcoal">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFinalAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                          finalAnswers[q.id] === oi
                            ? "border-charcoal bg-yellow-soft font-medium"
                            : "border-charcoal/25 bg-paper hover:bg-cream"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {finalSubmitted && (
                    <p className="text-xs text-ink-secondary">
                      {finalAnswers[q.id] === q.correctIndex ? "Correct — " : "Review — "}
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleSubmitFinal}
                disabled={Object.keys(finalAnswers).length < finalTotal}
                className="planner-btn bg-mint px-4 py-2 text-sm text-charcoal"
              >
                Submit & save score
              </button>
              {finalSubmitted && (
                <p className="text-sm font-medium text-deep-green tabular-nums">
                  Assessment saved: {finalScoreCount}/{finalTotal} ({finalPct}%)
                </p>
              )}
            </div>
          )}

          {stepIdx === 12 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold italic">Lesson completion</h2>
              <p className="text-sm text-ink-secondary">
                Mark this lesson complete only when you genuinely feel comfortable explaining it in your own words.
              </p>
              <button
                type="button"
                onClick={handleCompleteLesson}
                className={cn(
                  "planner-btn px-5 py-2.5 text-sm text-charcoal",
                  progress?.completed ? "bg-mint" : "bg-yellow"
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                {progress?.completed ? "Completed in your journal" : "Mark lesson complete"}
              </button>
            </div>
          )}
        </PlannerCard>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            className="planner-btn bg-paper px-4 py-2 text-sm text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </button>
          <button
            type="button"
            disabled={stepIdx === LESSON_STEPS.length - 1 || !canAdvanceFromKc}
            onClick={() => setStepIdx((s) => Math.min(LESSON_STEPS.length - 1, s + 1))}
            className="planner-btn bg-yellow px-4 py-2 text-sm text-charcoal"
          >
            {!canAdvanceFromKc ? (
              <>
                <Lock className="h-4 w-4" /> Pass check to continue
              </>
            ) : (
              <>
                Next step <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="10 structured subjects"
        title="AI Learning Academy"
        subtitle="Theory first, simple explanations, line-by-line code, exercises, and gated knowledge checks."
        shadow="mint"
      />

      {/* Subject Tabs */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
        {ACADEMY_SUBJECTS.map((subj) => {
          const isSelected = subj.slug === selectedSlug;
          const subjLessons = getLessonsBySubject(subj.slug);
          const done = subjLessons.filter((l) => db.lessonProgress[l.id]?.completed).length;
          return (
            <button
              key={subj.slug}
              type="button"
              onClick={() => setSelectedSlug(subj.slug)}
              className={cn(
                "rounded-xl border-2 px-3 py-2.5 text-left transition-colors",
                isSelected
                  ? cn("border-charcoal shadow-[2px_3px_0_0_#242027]", getPastelBgClass(subj.color))
                  : "border-charcoal/25 bg-paper hover:bg-cream"
              )}
            >
              <p className="truncate text-sm font-medium text-charcoal">{subj.shortTitle}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                {subjLessons.length > 0 ? `${done}/${subjLessons.length} done` : subj.phase}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Overview */}
      <PlannerCard
        tone={subject.color}
        tape={subject.color === "pink" ? "yellow" : "pink"}
        tapePosition="right"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-hand text-sm text-deep-green">
              {subject.phase} · ~{subject.estimatedWeeks} weeks
            </p>
            <h2 className="font-display text-2xl font-bold italic text-charcoal">
              {subject.title}
            </h2>
            <p className="mt-1.5 text-sm text-charcoal/85">{subject.description}</p>
          </div>
          <BookOpen className="h-8 w-8 shrink-0 text-charcoal/70" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {subject.modules.map((m) => (
            <span
              key={m}
              className="rounded-lg border border-charcoal/40 bg-paper/90 px-2.5 py-1 text-xs text-charcoal"
            >
              {m}
            </span>
          ))}
        </div>
      </PlannerCard>

      {/* Lessons List */}
      <section className="space-y-3">
        <h3 className="font-display text-xl font-bold italic text-charcoal">
          Structured lessons
        </h3>
        {lessons.length === 0 ? (
          <EmptyState
            title={`Planned for ${subject.phase}`}
            description="Your syllabus modules are mapped above. Focus on January Python Foundations first, or ask the AI Mentor to preview any topic from this subject."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {lessons.map((lesson) => {
              const p = db.lessonProgress[lesson.id];
              return (
                <PlannerCard soft key={lesson.id} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md border border-charcoal/40 bg-yellow-soft px-2 py-0.5 text-[11px] font-medium text-charcoal">
                        {lesson.weekLabel || `Lesson ${lesson.order}`}
                      </span>
                      {p?.completed && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-deep-green">
                          <CheckCircle2 className="h-4 w-4" /> Completed
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-display text-lg font-bold italic text-charcoal">
                      {lesson.title}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                      {lesson.introduction}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-charcoal/20 pt-3">
                    <span className="text-xs text-ink-muted tabular-nums">
                      {lesson.estimatedMinutes} min
                      {p?.assessmentScore != null ? ` · Score ${p.assessmentScore}%` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => openLesson(lesson)}
                      className="planner-btn bg-sky px-3 py-1.5 text-xs text-charcoal"
                    >
                      {p?.completed ? "Review lesson" : "Start lesson"}
                    </button>
                  </div>
                </PlannerCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
