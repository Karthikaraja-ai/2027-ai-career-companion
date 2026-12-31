"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Edit3, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { ACADEMY_SUBJECTS } from "@/lib/curriculum";
import {
  ConfirmDialog,
  EmptyState,
  PlannerCard,
  SectionHeading,
} from "@/components/planner-ui";
import { cn, getTodayIso } from "@/lib/utils";
import type { LearningNote } from "@/types/companion";

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function NotesView() {
  const { db, addNote, updateNote, deleteNote, notify } = useCompanion();
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [onlyRevision, setOnlyRevision] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Python Programming");
  const [content, setContent] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [difficult, setDifficult] = useState(false);
  const [needsRevision, setNeedsRevision] = useState(true);

  const filtered = useMemo(() => {
    if (!db) return [];
    const q = query.trim().toLowerCase();
    return db.notes.filter((n) => {
      if (subjectFilter !== "All" && n.subject !== subjectFilter) return false;
      if (onlyRevision && !n.needsRevision && !n.difficult) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.codeSnippet.toLowerCase().includes(q)
      );
    });
  }, [db, query, subjectFilter, onlyRevision]);

  if (!db) return null;

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSubject("Python Programming");
    setContent("");
    setCodeSnippet("");
    setDifficult(false);
    setNeedsRevision(true);
  };

  const startEdit = (n: LearningNote) => {
    setEditingId(n.id);
    setTitle(n.title);
    setSubject(n.subject);
    setContent(n.content);
    setCodeSnippet(n.codeSnippet);
    setDifficult(n.difficult);
    setNeedsRevision(n.needsRevision);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      const ok = await updateNote(editingId, {
        title: title.trim(),
        subject,
        content,
        codeSnippet,
        difficult,
        needsRevision,
      });
      if (ok) {
        notify("Note updated");
        resetForm();
      }
    } else {
      const ok = await addNote({
        title: title.trim(),
        subject,
        content,
        codeSnippet,
        difficult,
        needsRevision,
        nextRevisionDate: needsRevision ? addDaysIso(3) : null,
      });
      if (ok) resetForm();
    }
  };

  const handleMarkRevised = async (n: LearningNote) => {
    const nextCount = n.revisionCount + 1;
    const intervalDays = nextCount === 1 ? 3 : nextCount === 2 ? 7 : 14;
    const ok = await updateNote(n.id, {
      revisionCount: nextCount,
      needsRevision: false,
      difficult: false,
      nextRevisionDate: addDaysIso(intervalDays),
    });
    if (ok) notify(`Marked revised. Next check-in in ${intervalDays} days.`);
  };

  const dueCount = db.notes.filter(
    (n) => n.needsRevision || (n.nextRevisionDate && n.nextRevisionDate <= getTodayIso())
  ).length;

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Notebook & spaced revision"
        title="Notes & Revision Centre"
        subtitle="Save important concepts, code snippets, and tricky topics with spaced revisit scheduling."
        shadow="yellow"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="yellow" tape="mint" tapePosition="left" className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            {editingId ? "Edit note" : "New journal note"}
          </h2>
          <form onSubmit={handleSave} className="mt-4 space-y-3">
            <div>
              <label htmlFor="note-title" className="block text-xs font-medium text-charcoal">
                Title
              </label>
              <input
                id="note-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. List comprehensions vs loops"
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="note-subj" className="block text-xs font-medium text-charcoal">
                Subject
              </label>
              <select
                id="note-subj"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-xs"
              >
                {ACADEMY_SUBJECTS.map((s) => (
                  <option key={s.slug} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="TCS NQT">TCS NQT</option>
              </select>
            </div>

            <div>
              <label htmlFor="note-body" className="block text-xs font-medium text-charcoal">
                Explanation in your own words
              </label>
              <textarea
                id="note-body"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="planner-input notebook-lines mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="note-code" className="block text-xs font-medium text-charcoal">
                Code snippet (optional)
              </label>
              <textarea
                id="note-code"
                rows={3}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                placeholder="Paste Python snippet..."
                className="planner-input mt-1 w-full px-3 py-2 font-mono-code text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-charcoal">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={difficult}
                  onChange={(e) => setDifficult(e.target.checked)}
                />
                Difficult topic
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={needsRevision}
                  onChange={(e) => setNeedsRevision(e.target.checked)}
                />
                Add to revision list
              </label>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="planner-btn flex-1 bg-sky px-4 py-2 text-sm text-charcoal">
                <Plus className="h-4 w-4" /> {editingId ? "Update note" : "Save note"}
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

        <div className="space-y-4 lg:col-span-7">
          <PlannerCard tone="paper">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notes or code..."
                  className="planner-input w-full py-2 pl-9 pr-3 text-xs"
                />
              </div>
              <select
                aria-label="Filter notes by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="planner-input px-2.5 py-2 text-xs"
              >
                <option value="All">All subjects</option>
                {ACADEMY_SUBJECTS.map((s) => (
                  <option key={s.slug} value={s.title}>
                    {s.shortTitle}
                  </option>
                ))}
                <option value="TCS NQT">TCS NQT</option>
              </select>
              <button
                type="button"
                onClick={() => setOnlyRevision((v) => !v)}
                className={cn(
                  "planner-btn px-3 py-2 text-xs text-charcoal",
                  onlyRevision ? "bg-pink" : "bg-cream"
                )}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Revisit ({dueCount})
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {filtered.length === 0 ? (
                <EmptyState
                  title="No notes found"
                  description="Capture tricky concepts and clean code snippets as you study each lesson."
                />
              ) : (
                filtered.map((n) => (
                  <article
                    key={n.id}
                    className="rounded-xl border-2 border-charcoal/25 bg-cream/60 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-deep-green">{n.subject}</p>
                        <h3 className="font-display text-lg font-bold italic text-charcoal">
                          {n.title}
                        </h3>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${n.title}`}
                          onClick={() => startEdit(n)}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-yellow-soft hover:text-charcoal"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${n.title}`}
                          onClick={() => setConfirmDeleteId(n.id)}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    {n.content && (
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-ink-secondary sm:text-sm">
                        {n.content}
                      </p>
                    )}
                    {n.codeSnippet && (
                      <pre className="mt-2 overflow-x-auto rounded-lg border border-charcoal bg-charcoal p-2.5 font-mono-code text-xs text-cream">
                        <code>{n.codeSnippet}</code>
                      </pre>
                    )}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap gap-1.5">
                        {n.difficult && (
                          <span className="rounded border border-charcoal/40 bg-coral-soft px-2 py-0.5 text-charcoal">
                            Difficult
                          </span>
                        )}
                        {n.nextRevisionDate && (
                          <span className="rounded border border-charcoal/30 bg-paper px-2 py-0.5 text-ink-muted tabular-nums">
                            Next revisit: {n.nextRevisionDate}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleMarkRevised(n)}
                        className="inline-flex items-center gap-1 rounded-lg border border-charcoal bg-mint-soft px-2.5 py-1 font-medium text-charcoal hover:bg-mint"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark revised ({n.revisionCount})
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </PlannerCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete note?"
        description="This permanently removes the note from your journal."
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) void deleteNote(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}
