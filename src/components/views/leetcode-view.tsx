"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Code2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { computeUniqueLeetCodeStats } from "@/lib/metrics";
import {
  ConfirmDialog,
  EmptyState,
  PlannerCard,
  SectionHeading,
} from "@/components/planner-ui";
import { cn, getTodayIso } from "@/lib/utils";

export function LeetCodeView() {
  const { db, addLeetCodeProblem, updateLeetCodeProblem, deleteLeetCodeProblem } = useCompanion();
  const [diffFilter, setDiffFilter] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Accepted" | "Pending">("All");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [topic, setTopic] = useState("Arrays & Hashing");
  const [attempts, setAttempts] = useState("1");
  const [accepted, setAccepted] = useState(false);
  const [solutionApproach, setSolutionApproach] = useState("");

  const stats = useMemo(() => {
    if (!db) return { uniqueCount: 0, byDiff: { Easy: 0, Medium: 0, Hard: 0 } };
    return computeUniqueLeetCodeStats(db);
  }, [db]);

  if (!db) return null;

  const filtered = db.leetcodeProblems.filter((p) => {
    if (diffFilter !== "All" && p.difficulty !== diffFilter) return false;
    if (statusFilter === "Accepted" && !p.accepted) return false;
    if (statusFilter === "Pending" && p.accepted) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(number);
    if (!num || num < 1 || !title.trim()) return;
    const ok = await addLeetCodeProblem({
      number: Math.round(num),
      title: title.trim(),
      difficulty,
      topic: topic.trim() || "General",
      attempts: Math.max(0, Number(attempts) || 1),
      accepted,
      solutionApproach: solutionApproach.trim(),
      solvedDate: accepted ? getTodayIso() : null,
    });
    if (ok) {
      setNumber("");
      setTitle("");
      setAttempts("1");
      setAccepted(false);
      setSolutionApproach("");
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Unique accepted problems only"
        title="LeetCode Tracker"
        subtitle="Log problem number, difficulty, topic, attempts, solution approach, and revisions. Duplicates never inflate your solved count."
        shadow="yellow"
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <PlannerCard soft tone="yellow">
          <p className="text-xs text-ink-secondary">Unique solved</p>
          <p className="mt-1 font-display text-3xl font-bold text-charcoal tabular-nums">
            {stats.uniqueCount}
          </p>
        </PlannerCard>
        <PlannerCard soft tone="mint">
          <p className="text-xs text-ink-secondary">Easy</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {stats.byDiff.Easy}
          </p>
        </PlannerCard>
        <PlannerCard soft tone="sky">
          <p className="text-xs text-ink-secondary">Medium</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {stats.byDiff.Medium}
          </p>
        </PlannerCard>
        <PlannerCard soft tone="pink">
          <p className="text-xs text-ink-secondary">Hard</p>
          <p className="mt-1 font-display text-2xl font-bold text-charcoal tabular-nums">
            {stats.byDiff.Hard}
          </p>
        </PlannerCard>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="paper" tape="sky" tapePosition="left" className="lg:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold italic text-charcoal">
            <Code2 className="h-5 w-5" /> Log problem
          </h2>
          <form onSubmit={handleAdd} className="mt-3 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="lc-num" className="block text-xs font-medium">
                  # No.
                </label>
                <input
                  id="lc-num"
                  type="number"
                  min={1}
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="1"
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="lc-title" className="block text-xs font-medium">
                  Title
                </label>
                <input
                  id="lc-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Two Sum"
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="lc-diff" className="block text-xs font-medium">
                  Difficulty
                </label>
                <select
                  id="lc-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="lc-att" className="block text-xs font-medium">
                  Attempts
                </label>
                <input
                  id="lc-att"
                  type="number"
                  min={0}
                  value={attempts}
                  onChange={(e) => setAttempts(e.target.value)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="lc-topic" className="block text-xs font-medium">
                Topic
              </label>
              <input
                id="lc-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Arrays, Two Pointers, DP..."
                className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="lc-approach" className="block text-xs font-medium">
                Solution approach & complexity
              </label>
              <textarea
                id="lc-approach"
                rows={3}
                value={solutionApproach}
                onChange={(e) => setSolutionApproach(e.target.value)}
                placeholder="e.g. Hash map single pass O(n) time, O(n) space"
                className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              Accepted submission
            </label>

            <button type="submit" className="planner-btn w-full bg-mint px-4 py-2 text-sm text-charcoal">
              <Plus className="h-4 w-4" /> Save problem
            </button>
          </form>
        </PlannerCard>

        <div className="space-y-4 lg:col-span-8">
          <PlannerCard tone="paper">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDiffFilter(d)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs",
                      diffFilter === d
                        ? "border-charcoal bg-yellow-soft font-medium text-charcoal"
                        : "border-charcoal/20 bg-cream text-ink-muted"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(["All", "Accepted", "Pending"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs",
                      statusFilter === s
                        ? "border-charcoal bg-sky-soft font-medium text-charcoal"
                        : "border-charcoal/20 bg-cream text-ink-muted"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {filtered.length === 0 ? (
                <EmptyState
                  title="No coding problems logged yet"
                  description="Record real submissions as you solve them. Only unique accepted problem numbers count toward your total."
                />
              ) : (
                filtered.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border-2 border-charcoal/25 bg-cream/60 p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-bold italic text-charcoal">
                          <span className="font-mono-code text-sm not-italic text-ink-muted">
                            #{p.number}
                          </span>{" "}
                          {p.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-secondary">
                          {p.difficulty} · {p.topic} ·{" "}
                          <span className="tabular-nums">{p.attempts} attempt(s)</span>
                          {p.revisionDates.length > 0
                            ? ` · ${p.revisionDates.length} revision(s)`
                            : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void updateLeetCodeProblem(p.id, {
                              accepted: !p.accepted,
                              solvedDate: !p.accepted ? getTodayIso() : null,
                            })
                          }
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
                            p.accepted
                              ? "border-deep-green bg-mint text-charcoal"
                              : "border-charcoal/30 bg-paper text-ink-secondary"
                          )}
                        >
                          <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                          {p.accepted ? "Accepted" : "Mark accepted"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateLeetCodeProblem(p.id, {
                              attempts: p.attempts + 1,
                            })
                          }
                          className="rounded-lg border border-charcoal/30 bg-paper px-2 py-1 text-[11px] text-charcoal hover:bg-yellow-soft"
                        >
                          +1 try
                        </button>
                        <button
                          type="button"
                          aria-label="Log revision"
                          onClick={() =>
                            void updateLeetCodeProblem(p.id, {
                              logRevisionDate: getTodayIso(),
                            })
                          }
                          className="rounded-lg border border-charcoal/30 bg-paper p-1.5 text-charcoal hover:bg-pink-soft"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${p.title}`}
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {p.solutionApproach && (
                      <p className="mt-2 rounded-lg border border-charcoal/15 bg-paper px-2.5 py-1.5 text-xs text-ink-secondary">
                        {p.solutionApproach}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </PlannerCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete problem?"
        description="Removes this entry from your LeetCode tracker."
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) void deleteLeetCodeProblem(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}
