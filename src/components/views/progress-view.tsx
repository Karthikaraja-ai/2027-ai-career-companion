"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calendar, Download, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { PROFICIENCY_SCORE, computeOverallCareerMetrics } from "@/lib/metrics";
import { PlannerCard, SectionHeading } from "@/components/planner-ui";
import { getMonthIso, getTodayIso } from "@/lib/utils";

export function ProgressView() {
  const {
    db,
    addStudySession,
    deleteStudySession,
    saveAssessmentResult,
    saveMonthlyReview,
    sendMentorMessage,
  } = useCompanion();

  const [reviewMonth, setReviewMonth] = useState(getMonthIso());
  const existingReview = db?.monthlyReviews.find((r) => r.month === reviewMonth);
  const [learned, setLearned] = useState(existingReview?.learned ?? "");
  const [completed, setCompleted] = useState(existingReview?.completed ?? "");
  const [wentWell, setWentWell] = useState(existingReview?.wentWell ?? "");
  const [weakAreas, setWeakAreas] = useState(existingReview?.weakAreas ?? "");
  const [revisionTopics, setRevisionTopics] = useState(existingReview?.revisionTopics ?? "");
  const [nextMonthPlan, setNextMonthPlan] = useState(existingReview?.nextMonthPlan ?? "");

  // Manual Assessment Tracker state
  const [assessTitle, setAssessTitle] = useState("");
  const [assessScope, setAssessScope] = useState<"lesson" | "nqt" | "agentic">("lesson");
  const [assessScore, setAssessScore] = useState("");
  const [assessTotal, setAssessTotal] = useState("10");
  const [assessWeak, setAssessWeak] = useState("");

  // 365-day historical date editor state
  const [historyDate, setHistoryDate] = useState(getTodayIso());
  const [histTrack, setHistTrack] = useState<"AI Career" | "TCS NQT" | "Projects" | "Revision">(
    "AI Career"
  );
  const [histTopic, setHistTopic] = useState("");
  const [histMinutes, setHistMinutes] = useState("60");

  // AI Progress Analyst state (uses live Gemini /api/mentor with real progress context)
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    if (!db) return null;
    return computeOverallCareerMetrics(db);
  }, [db]);

  if (!db || !metrics) return null;

  const skillChartData = db.skills.map((s) => ({
    name: s.name.split(" ")[0],
    fullName: s.name,
    score: PROFICIENCY_SCORE[s.proficiency],
  }));

  const dateSessions = db.studySessions.filter((s) => s.date === historyDate);
  const dateTasks = db.tasks.filter((t) => t.dueDate === historyDate);

  const handleLogHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(histMinutes);
    if (!histTopic.trim() || Number.isNaN(mins) || mins < 5) return;
    const ok = await addStudySession({
      date: historyDate,
      track: histTrack,
      topic: histTopic.trim(),
      minutes: Math.round(mins),
    });
    if (ok) setHistTopic("");
  };

  const handleRunAnalyst = async () => {
    setAnalyzing(true);
    setAnalysisError(null);
    const res = await sendMentorMessage({
      subject: "AI Engineer Career Analysis",
      languageMode: db.profile.preferredLanguage,
      message:
        "Use get_learner_progress and get_active_roadmap_week to analyze my real saved 2027 progress right now. List: (1) My strongest areas, (2) My biggest weaknesses and gaps against the annual roadmap, (3) Top 3 revision priorities, and (4) Concrete next learning actions for the next 7 days.",
    });
    setAnalyzing(false);
    if (!res.ok) {
      setAnalysisError(res.error || "Unable to run AI Progress Analyst.");
      return;
    }
    const found = db.conversations.find((c) => c.id === res.conversationId);
    if (found) {
      const lastAssistant = [...found.messages].reverse().find((m) => m.role === "assistant");
      if (lastAssistant) setAnalysisText(lastAssistant.content);
    } else {
      setAnalysisText("Analysis saved inside AI Mentor conversation history.");
    }
  };

  const handleMonthChange = (m: string) => {
    setReviewMonth(m);
    const found = db.monthlyReviews.find((r) => r.month === m);
    setLearned(found?.learned ?? "");
    setCompleted(found?.completed ?? "");
    setWentWell(found?.wentWell ?? "");
    setWeakAreas(found?.weakAreas ?? "");
    setRevisionTopics(found?.revisionTopics ?? "");
    setNextMonthPlan(found?.nextMonthPlan ?? "");
  };

  const handleLogAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = Number(assessScore);
    const t = Number(assessTotal);
    if (!assessTitle.trim() || Number.isNaN(s) || Number.isNaN(t) || t < 1 || s < 0 || s > t) return;
    const ok = await saveAssessmentResult({
      scope: assessScope,
      refId: assessTitle.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 40),
      title: assessTitle.trim(),
      score: Math.round(s),
      total: Math.round(t),
      durationSeconds: 0,
      weakTopics: assessWeak
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    });
    if (ok) {
      setAssessTitle("");
      setAssessScore("");
      setAssessWeak("");
    }
  };

  const weakTopicMap = new Map<string, number>();
  for (const r of db.assessmentResults) {
    for (const w of r.weakTopics) {
      weakTopicMap.set(w, (weakTopicMap.get(w) ?? 0) + 1);
    }
  }
  const weakTopics = Array.from(weakTopicMap.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="365-day growth measurement & backups"
        title="Progress & Analytics"
        subtitle="Study hours combine manually logged sessions with estimates from completed roadmap topics and accepted LeetCode problems. Estimates are labelled and are not stopwatch records."
        shadow="pink"
        right={
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/export?format=json"
              className="planner-btn bg-paper px-3 py-1.5 text-xs text-charcoal"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </a>
            <a
              href="/api/export?format=csv"
              className="planner-btn bg-mint px-3 py-1.5 text-xs text-charcoal"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </a>
          </div>
        }
      />

      {/* AI Progress Analyst Card */}
      <PlannerCard tone="yellow" tape="pink" tapePosition="left">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold italic text-charcoal">
              <Sparkles className="h-5 w-5" /> AI Progress Analyst
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Connects your live Gemini Mentor to actual skills, assessments, LeetCode counts, and roadmap pace.
            </p>
          </div>
          <button
            type="button"
            disabled={analyzing}
            onClick={() => void handleRunAnalyst()}
            className="planner-btn bg-paper px-4 py-2 text-xs text-charcoal"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" /> Analyze my 2027 progress
              </>
            )}
          </button>
        </div>
        {analysisError && (
          <p className="mt-3 rounded-lg border-2 border-charcoal bg-coral-soft px-3 py-2 text-xs text-charcoal">
            {analysisError}
          </p>
        )}
        {analysisText && (
          <div className="mt-3 whitespace-pre-wrap rounded-xl border-2 border-charcoal bg-paper p-3.5 text-xs leading-relaxed text-charcoal sm:text-sm">
            {analysisText}
          </div>
        )}
      </PlannerCard>

      {/* Study Hours Breakdown */}
      <PlannerCard tone="mint" tape="yellow" tapePosition="left">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Your learning time</p>
            <h2 className="font-display text-3xl font-bold italic text-charcoal">
              {metrics.totalStudyHours.toFixed(1)} hours
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Based on completed learning and manually logged sessions.
            </p>
          </div>
          <div className="rounded-xl border-2 border-charcoal bg-paper px-4 py-2 text-right">
            <p className="text-[10px] uppercase tracking-wide text-ink-secondary">Completed Python topics</p>
            <p className="text-xl font-bold text-charcoal">{metrics.roadmapTopicsDone}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Python / roadmap estimate</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.estimatedRoadmapHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">{metrics.roadmapTopicsDone} completed topics × 30 min</p>
          </div>
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Accepted LeetCode estimate</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.estimatedLeetCodeHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">{metrics.uniqueLeetCodeSolved} unique accepted problems × 45 min</p>
          </div>
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs text-ink-secondary">Manually logged sessions</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-charcoal">{metrics.loggedStudyHours.toFixed(1)}h</p>
            <p className="text-[11px] text-ink-muted">Time entered in your study log</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
          Estimates are approximate learning-time credits, not stopwatch records. Projects and tasks are not added unless their study time is logged, to avoid double-counting.
        </p>
      </PlannerCard>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="paper" tape="sky" tapePosition="left" className="lg:col-span-7">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            2027 estimated study hours
          </h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(36,32,39,0.15)" />
                <XAxis dataKey="month" stroke="#242027" fontSize={11} />
                <YAxis stroke="#242027" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fffdf7",
                    border: "2px solid #242027",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="studyHours"
                  fill="#a9d6e5"
                  stroke="#242027"
                  strokeWidth={1.5}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PlannerCard>

        <PlannerCard tone="paper" tape="mint" tapePosition="right" className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            Skill growth (%)
          </h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(36,32,39,0.15)" />
                <XAxis dataKey="name" stroke="#242027" fontSize={10} interval={0} angle={-25} textAnchor="end" height={45} />
                <YAxis domain={[0, 100]} stroke="#242027" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fffdf7",
                    border: "2px solid #242027",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="score"
                  fill="#c8e5d1"
                  stroke="#242027"
                  strokeWidth={1.5}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PlannerCard>
      </div>

      {/* 365-Day Historical Date Viewer & Editor */}
      <PlannerCard tone="sky" tape="yellow" tapePosition="center">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold italic text-charcoal">
              <Calendar className="h-5 w-5" /> 2027 History — View & Edit Any Date
            </h2>
            <p className="text-xs text-ink-secondary">
              Pick any date from January 1 to December 31, 2027 (or later) to inspect or add real study logs.
            </p>
          </div>
          <input
            type="date"
            aria-label="Select historical date"
            value={historyDate}
            onChange={(e) => setHistoryDate(e.target.value)}
            className="planner-input px-3 py-1.5 text-sm"
          />
        </div>

        <form onSubmit={handleLogHistory} className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
          <select
            aria-label="History session track"
            value={histTrack}
            onChange={(e) => setHistTrack(e.target.value as typeof histTrack)}
            className="planner-input px-2.5 py-2 text-xs sm:col-span-3"
          >
            <option value="AI Career">AI Career</option>
            <option value="TCS NQT">TCS NQT</option>
            <option value="Projects">Projects</option>
            <option value="Revision">Revision</option>
          </select>
          <input
            type="text"
            required
            value={histTopic}
            onChange={(e) => setHistTopic(e.target.value)}
            placeholder="Topic studied on this date..."
            className="planner-input px-3 py-2 text-xs sm:col-span-5"
          />
          <input
            type="number"
            min={5}
            max={480}
            required
            value={histMinutes}
            onChange={(e) => setHistMinutes(e.target.value)}
            aria-label="Minutes studied"
            className="planner-input px-3 py-2 text-xs tabular-nums sm:col-span-2"
          />
          <button
            type="submit"
            className="planner-btn bg-mint px-3 py-2 text-xs text-charcoal sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" /> Add log
          </button>
        </form>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs font-medium text-charcoal">
              Study logs for {historyDate} ({dateSessions.length})
            </p>
            {dateSessions.length === 0 ? (
              <p className="mt-1.5 text-xs text-ink-muted">No study sessions logged on this date.</p>
            ) : (
              <ul className="mt-2 divide-y divide-dashed divide-charcoal/20 text-xs">
                {dateSessions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="truncate text-charcoal">
                      <strong>{s.track}:</strong> {s.topic} ({s.minutes}m)
                    </span>
                    <button
                      type="button"
                      aria-label="Delete session"
                      onClick={() => void deleteStudySession(s.id)}
                      className="rounded p-1 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-xl border border-charcoal/30 bg-paper p-3">
            <p className="text-xs font-medium text-charcoal">
              Tasks scheduled on {historyDate} ({dateTasks.length})
            </p>
            {dateTasks.length === 0 ? (
              <p className="mt-1.5 text-xs text-ink-muted">No tasks recorded on this date.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs">
                {dateTasks.map((t) => (
                  <li key={t.id} className="text-charcoal">
                    {t.completed ? "✓" : "○"} {t.title} ({t.durationMinutes}m)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </PlannerCard>

      {/* Assessment Tracker (All Attempts + Manual Logging) */}
      <PlannerCard tone="paper" tape="coral" tapePosition="left">
        <h2 className="font-display text-xl font-bold italic text-charcoal">
          Assessment Tracker ({db.assessmentResults.length} recorded)
        </h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Log quizzes, Python exercises, debugging challenges, or topic-wise tests alongside automatic Academy, Agentic Lab, and TCS NQT attempts.
        </p>

        <form onSubmit={handleLogAssessment} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            required
            value={assessTitle}
            onChange={(e) => setAssessTitle(e.target.value)}
            placeholder="Assessment title (e.g. Python Loops Drill)"
            className="planner-input px-3 py-2 text-xs sm:col-span-4"
          />
          <select
            aria-label="Assessment track"
            value={assessScope}
            onChange={(e) => setAssessScope(e.target.value as typeof assessScope)}
            className="planner-input px-2.5 py-2 text-xs sm:col-span-2"
          >
            <option value="lesson">AI / Python</option>
            <option value="agentic">Agentic AI</option>
            <option value="nqt">TCS NQT</option>
          </select>
          <input
            type="number"
            min={0}
            required
            value={assessScore}
            onChange={(e) => setAssessScore(e.target.value)}
            placeholder="Score"
            aria-label="Score achieved"
            className="planner-input px-2.5 py-2 text-xs tabular-nums sm:col-span-1"
          />
          <input
            type="number"
            min={1}
            required
            value={assessTotal}
            onChange={(e) => setAssessTotal(e.target.value)}
            placeholder="Out of"
            aria-label="Total marks"
            className="planner-input px-2.5 py-2 text-xs tabular-nums sm:col-span-1"
          />
          <input
            type="text"
            value={assessWeak}
            onChange={(e) => setAssessWeak(e.target.value)}
            placeholder="Weak topics (comma-sep)"
            className="planner-input px-2.5 py-2 text-xs sm:col-span-2"
          />
          <button
            type="submit"
            className="planner-btn bg-sky px-3 py-2 text-xs text-charcoal sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" /> Record
          </button>
        </form>

        {db.assessmentResults.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-charcoal text-charcoal">
                  <th className="py-2 pr-3">Assessment</th>
                  <th className="py-2 pr-3">Track</th>
                  <th className="py-2 pr-3 text-right">Score</th>
                  <th className="py-2 pr-3 text-right">Accuracy</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-charcoal/20">
                {db.assessmentResults.slice(0, 12).map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 font-medium text-charcoal">{a.title}</td>
                    <td className="py-2 pr-3 capitalize text-ink-secondary">{a.scope}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {a.score}/{a.total}
                    </td>
                    <td className="py-2 pr-3 text-right font-medium tabular-nums text-deep-green">
                      {a.accuracy}%
                    </td>
                    <td className="py-2 tabular-nums text-ink-muted">
                      {a.createdAt.slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PlannerCard>

      {/* Weak Topics & Monthly Review */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="pink" className="lg:col-span-4">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            Weak topics ({weakTopics.length})
          </h2>
          {weakTopics.length === 0 ? (
            <p className="mt-2 text-xs text-ink-secondary">
              No weak topics recorded yet. Complete quizzes or assessments to surface gaps automatically.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {weakTopics.map(([topic, count]) => (
                <li
                  key={topic}
                  className="flex items-center justify-between rounded-lg border border-charcoal/30 bg-paper px-3 py-1.5 text-xs"
                >
                  <span className="font-medium text-charcoal">{topic}</span>
                  <span className="tabular-nums text-ink-muted">{count}x missed</span>
                </li>
              ))}
            </ul>
          )}
        </PlannerCard>

        <PlannerCard tone="paper" className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold italic text-charcoal">
              Monthly Review Reflection
            </h2>
            <input
              type="month"
              aria-label="Select review month"
              value={reviewMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="planner-input px-3 py-1 text-xs"
            />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <textarea
              rows={2}
              value={learned}
              onChange={(e) => setLearned(e.target.value)}
              placeholder="What I learned..."
              className="planner-input px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={completed}
              onChange={(e) => setCompleted(e.target.value)}
              placeholder="What I completed..."
              className="planner-input px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={wentWell}
              onChange={(e) => setWentWell(e.target.value)}
              placeholder="What went well..."
              className="planner-input px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={weakAreas}
              onChange={(e) => setWeakAreas(e.target.value)}
              placeholder="Weak areas..."
              className="planner-input px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={revisionTopics}
              onChange={(e) => setRevisionTopics(e.target.value)}
              placeholder="Topics to revise..."
              className="planner-input px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={nextMonthPlan}
              onChange={(e) => setNextMonthPlan(e.target.value)}
              placeholder="Next month focus..."
              className="planner-input px-3 py-2 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              void saveMonthlyReview({
                month: reviewMonth,
                learned,
                completed,
                wentWell,
                weakAreas,
                revisionTopics,
                nextMonthPlan,
              })
            }
            className="planner-btn mt-3 bg-yellow px-4 py-2 text-xs text-charcoal"
          >
            Save monthly review
          </button>
        </PlannerCard>
      </div>
    </div>
  );
}
