"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Circle, Edit3, Plus, Sparkles, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { getNqtPhaseForMonth, getWeekById } from "@/lib/annual-roadmap";
import {
  ConfirmDialog,
  EmptyState,
  PlannerCard,
  ProgressBar,
  SectionHeading,
} from "@/components/planner-ui";
import type { AppSection } from "@/components/app-shell";
import { cn, getTodayIso } from "@/lib/utils";
import type { DailyTask, TaskCategory, TaskPriority } from "@/types/companion";

const CATEGORIES: TaskCategory[] = [
  "Python",
  "AI/ML Learning",
  "Agentic AI",
  "TCS NQT",
  "Coding Practice",
  "Projects",
  "Revision",
  "Personal Growth",
];

interface PlannerViewProps {
  onNavigate: (section: AppSection) => void;
}

export function PlannerView({ onNavigate }: PlannerViewProps) {
  const { db, addTask, updateTask, deleteTask, notify } = useCompanion();
  const [viewMode, setViewMode] = useState<"daily" | "weekly" | "monthly">("daily");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Python");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [notes, setNotes] = useState("");

  const today = getTodayIso();

  const filteredTasks = useMemo(() => {
    if (!db) return [];
    return db.tasks.filter((t) => {
      if (statusFilter === "pending" && t.completed) return false;
      if (statusFilter === "completed" && !t.completed) return false;
      if (viewMode === "daily") return t.dueDate === today;
      if (viewMode === "weekly") {
        const end = new Date();
        end.setDate(end.getDate() + 6);
        const endIso = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(end.getDate()).padStart(2, "0")}`;
        return t.dueDate >= today && t.dueDate <= endIso;
      }
      return true;
    });
  }, [db, statusFilter, viewMode, today]);

  if (!db) return null;

  const { month: activeMonth, week: activeWeek } = getWeekById(db.roadmap.activeWeekId);
  const nqtPhase = getNqtPhaseForMonth(activeMonth.monthNumber);

  // Derive non-duplicate suggestions strictly from the active roadmap week
  const suggestions: { ref: string; title: string; category: TaskCategory; duration: number }[] = [
    ...activeWeek.topics.slice(0, 2).map((topic, idx) => ({
      ref: `${activeWeek.id}-topic-${idx}`,
      title: `Learn: ${topic}`,
      category:
        activeMonth.linkedSubjectSlug === "python"
          ? ("Python" as TaskCategory)
          : activeMonth.linkedSubjectSlug === "agentic-ai"
            ? ("Agentic AI" as TaskCategory)
            : ("AI/ML Learning" as TaskCategory),
      duration: 45,
    })),
    {
      ref: `${activeWeek.id}-coding`,
      title: `Coding: ${activeWeek.codingPractice}`,
      category: "Coding Practice",
      duration: 45,
    },
    {
      ref: `${nqtPhase.id}-${activeWeek.id}-nqt`,
      title: `TCS NQT: ${nqtPhase.focus[activeWeek.weekNumber - 1] ?? nqtPhase.focus[0]}`,
      category: "TCS NQT",
      duration: 30,
    },
  ];

  const hasSuggestion = (ref: string, label: string) =>
    db.tasks.some(
      (t) =>
        t.roadmapRef === ref ||
        (t.dueDate === today && t.title.toLowerCase() === label.toLowerCase())
    );

  const handleAddSuggestion = async (s: (typeof suggestions)[number]) => {
    if (hasSuggestion(s.ref, s.title)) {
      notify("Already in your planner — skipped duplicate.", "info");
      return;
    }
    await addTask({
      title: s.title,
      category: s.category,
      priority: "medium",
      dueDate: today,
      durationMinutes: s.duration,
      notes: `From ${activeMonth.monthName} Week ${activeWeek.weekNumber}`,
      roadmapRef: s.ref,
    });
  };

  const doneCount = filteredTasks.filter((t) => t.completed).length;

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Python");
    setPriority("medium");
    setDueDate(today);
    setDurationMinutes("45");
    setNotes("");
  };

  const startEdit = (t: DailyTask) => {
    setEditingId(t.id);
    setTitle(t.title);
    setCategory(t.category);
    setPriority(t.priority);
    setDueDate(t.dueDate);
    setDurationMinutes(String(t.durationMinutes));
    setNotes(t.notes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const mins = Math.max(5, Math.min(480, Number(durationMinutes) || 30));
    if (editingId) {
      const ok = await updateTask(editingId, {
        title: title.trim(),
        category,
        priority,
        dueDate,
        durationMinutes: mins,
        notes: notes.trim(),
      });
      if (ok) resetForm();
    } else {
      const ok = await addTask({
        title: title.trim(),
        category,
        priority,
        dueDate,
        durationMinutes: mins,
        notes: notes.trim(),
      });
      if (ok) resetForm();
    }
  };

  const now = new Date();
  const year = now.getFullYear();
  const monthIdx = now.getMonth();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstDayOffset = (new Date(year, monthIdx, 1).getDay() + 6) % 7;

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel={`Synced with ${activeMonth.monthName} · Week ${activeWeek.weekNumber}`}
        title="Daily Planner"
        subtitle="Turn your active roadmap week into manageable daily study blocks without duplicating tasks."
        shadow="pink"
      />

      {/* Suggested Tasks Derived from Active Roadmap Week */}
      <PlannerCard tone="mint" tape="yellow" tapePosition="left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 font-hand text-sm text-deep-green">
              <Sparkles className="h-4 w-4" /> Suggested from {activeMonth.monthName} Week{" "}
              {activeWeek.weekNumber}: {activeWeek.title}
            </p>
            <p className="text-xs text-ink-secondary">
              Click any item to add it once for today ({db.profile.aiDailyMinutes}m AI +{" "}
              {db.profile.nqtDailyMinutes}m TCS NQT).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="text-xs font-medium text-deep-green underline"
          >
            Change active week
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {suggestions.map((s) => {
            const added = hasSuggestion(s.ref, s.title);
            return (
              <button
                key={s.ref}
                type="button"
                disabled={added}
                onClick={() => void handleAddSuggestion(s)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs transition-colors",
                  added
                    ? "border-deep-green/40 bg-paper/70 text-ink-muted cursor-default"
                    : "border-charcoal bg-paper text-charcoal hover:bg-yellow-soft"
                )}
              >
                <span className="truncate font-medium">{s.title}</span>
                <span className="shrink-0 tabular-nums text-[11px]">
                  {added ? "Added" : `+ ${s.duration}m`}
                </span>
              </button>
            );
          })}
        </div>
      </PlannerCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="yellow" tape="pink" tapePosition="left" className="lg:col-span-4">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            {editingId ? "Edit task" : "Add custom task"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="task-title" className="block text-xs font-medium text-charcoal">
                Task title
              </label>
              <input
                id="task-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Solve 5 loop problems"
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="task-cat" className="block text-xs font-medium text-charcoal">
                  Category
                </label>
                <select
                  id="task-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="task-pri" className="block text-xs font-medium text-charcoal">
                  Priority
                </label>
                <select
                  id="task-pri"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="task-date" className="block text-xs font-medium text-charcoal">
                  Due date
                </label>
                <input
                  id="task-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="task-dur" className="block text-xs font-medium text-charcoal">
                  Minutes
                </label>
                <input
                  id="task-dur"
                  type="number"
                  min={5}
                  max={480}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="planner-input mt-1 w-full px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="task-notes" className="block text-xs font-medium text-charcoal">
                Notes (optional)
              </label>
              <textarea
                id="task-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="planner-btn flex-1 bg-sky px-4 py-2 text-sm text-charcoal">
                <Plus className="h-4 w-4" /> {editingId ? "Save changes" : "Add task"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="planner-btn bg-paper px-3 py-2 text-xs text-charcoal"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </PlannerCard>

        <div className="space-y-4 lg:col-span-8">
          <PlannerCard tone="paper">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(["daily", "weekly", "monthly"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setViewMode(m)}
                    className={cn(
                      "rounded-lg border-2 px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                      viewMode === m
                        ? "border-charcoal bg-sky shadow-[1px_2px_0_0_#242027]"
                        : "border-charcoal/20 bg-cream text-ink-secondary"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(["all", "pending", "completed"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs capitalize",
                      statusFilter === s
                        ? "border-charcoal bg-yellow-soft font-medium text-charcoal"
                        : "border-charcoal/20 bg-paper text-ink-muted"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <ProgressBar
                value={doneCount}
                max={Math.max(1, filteredTasks.length)}
                color="green"
                label={`Completion (${doneCount}/${filteredTasks.length})`}
              />
            </div>

            {viewMode === "monthly" && (
              <div className="mt-5 rounded-xl border border-charcoal/25 bg-cream/60 p-3">
                <p className="mb-2 font-hand text-sm text-charcoal">
                  {now.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </p>
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-ink-muted">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                  {Array.from({ length: firstDayOffset }).map((_, i) => (
                    <span key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const iso = `${year}-${String(monthIdx + 1).padStart(2, "0")}-${String(
                      dayNum
                    ).padStart(2, "0")}`;
                    const count = db.tasks.filter((t) => t.dueDate === iso).length;
                    const isToday = iso === today;
                    return (
                      <div
                        key={iso}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-lg border py-1.5 text-xs tabular-nums",
                          isToday
                            ? "border-charcoal bg-yellow font-medium text-charcoal"
                            : "border-charcoal/15 bg-paper text-charcoal"
                        )}
                      >
                        <span>{dayNum}</span>
                        {count > 0 && (
                          <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-deep-green" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {filteredTasks.length === 0 ? (
                <EmptyState
                  title="No tasks in this view"
                  description="Pick a suggested block from your active roadmap week above or add a custom task."
                />
              ) : (
                filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 rounded-xl border-2 border-charcoal/25 bg-cream/60 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => void updateTask(task.id, { completed: !task.completed })}
                      aria-label={task.completed ? `Mark ${task.title} pending` : `Mark ${task.title} done`}
                      className="mt-0.5 shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-deep-green" />
                      ) : (
                        <Circle className="h-5 w-5 text-charcoal/50" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          task.completed ? "text-ink-muted line-through" : "text-charcoal"
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {task.category} · {task.priority} · {task.dueDate} ·{" "}
                        <span className="tabular-nums">{task.durationMinutes} min</span>
                      </p>
                      {task.notes && (
                        <p className="mt-1 text-xs text-ink-secondary">{task.notes}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => startEdit(task)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-yellow-soft hover:text-charcoal"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => setConfirmDeleteId(task.id)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PlannerCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete task?"
        description="This permanently removes the task from your planner."
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) void deleteTask(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}
