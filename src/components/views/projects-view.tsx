"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import {
  ConfirmDialog,
  PlannerCard,
  ProgressBar,
  SectionHeading,
} from "@/components/planner-ui";
import { cn, isValidHttpUrl } from "@/lib/utils";
import type { ProjectItem } from "@/types/companion";

export function ProjectsView() {
  const { db, addProject, updateProject, deleteProject, notify } = useCompanion();
  const [filter, setFilter] = useState<"All" | "Beginner" | "Intermediate" | "Advanced">("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDiff, setNewDiff] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [newTech, setNewTech] = useState("Python");
  const [newMilestones, setNewMilestones] = useState("Plan design\nBuild core logic\nTest & document");

  if (!db) return null;

  const projects =
    filter === "All" ? db.projects : db.projects.filter((p) => p.difficulty === filter);
  const selected = projects.find((p) => p.id === selectedId) ?? projects[0] ?? null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const ok = await addProject({
      title: newTitle.trim(),
      description: newDesc.trim(),
      difficulty: newDiff,
      technologies: newTech.split(",").map((s) => s.trim()).filter(Boolean),
      objectives: [],
      milestones: newMilestones.split("\n").map((s) => s.trim()).filter(Boolean),
    });
    if (ok) {
      setNewTitle("");
      setNewDesc("");
      setShowCreate(false);
    }
  };

  const toggleMilestone = async (proj: ProjectItem, msId: string) => {
    const next = proj.milestones.map((m) =>
      m.id === msId ? { ...m, completed: !m.completed } : m
    );
    const doneAll = next.length > 0 && next.every((m) => m.completed);
    await updateProject(proj.id, {
      milestones: next,
      status: doneAll ? "completed" : next.some((m) => m.completed) ? "in_progress" : "planned",
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Learn by building"
        title="Project Studio"
        subtitle="Track beginner Python scripts through intermediate ML apps and advanced Agentic AI deployments."
        shadow="yellow"
        right={
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="planner-btn bg-mint px-4 py-2 text-sm text-charcoal"
          >
            <Plus className="h-4 w-4" /> New project
          </button>
        }
      />

      {showCreate && (
        <PlannerCard tone="yellow" tape="pink" tapePosition="left">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            Create custom project
          </h2>
          <form onSubmit={handleCreate} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-title" className="block text-xs font-medium">
                Project title
              </label>
              <input
                id="proj-title"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. AI Research Agent"
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-diff" className="block text-xs font-medium">
                Difficulty
              </label>
              <select
                id="proj-diff"
                value={newDiff}
                onChange={(e) => setNewDiff(e.target.value as typeof newDiff)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="proj-desc" className="block text-xs font-medium">
                Description
              </label>
              <input
                id="proj-desc"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="What problem does it solve?"
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-tech" className="block text-xs font-medium">
                Technologies (comma separated)
              </label>
              <input
                id="proj-tech"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-ms" className="block text-xs font-medium">
                Milestones (one per line)
              </label>
              <textarea
                id="proj-ms"
                rows={3}
                value={newMilestones}
                onChange={(e) => setNewMilestones(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-xs"
              />
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="planner-btn bg-sky px-4 py-2 text-sm text-charcoal">
                Save project
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="planner-btn bg-paper px-4 py-2 text-sm text-charcoal"
              >
                Cancel
              </button>
            </div>
          </form>
        </PlannerCard>
      )}

      <div className="flex flex-wrap gap-2">
        {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setFilter(d)}
            className={cn(
              "planner-btn px-3.5 py-1.5 text-xs text-charcoal",
              filter === d ? "bg-sky" : "bg-paper"
            )}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {projects.map((p) => {
            const done = p.milestones.filter((m) => m.completed).length;
            const total = Math.max(1, p.milestones.length);
            const active = selected?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={cn(
                  "w-full rounded-2xl border-2 p-4 text-left transition-colors",
                  active
                    ? "border-charcoal bg-yellow-soft shadow-[3px_3px_0_0_#242027]"
                    : "border-charcoal/25 bg-paper hover:bg-cream"
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded border border-charcoal/40 bg-paper px-2 py-0.5 font-medium text-charcoal">
                    {p.difficulty}
                  </span>
                  <span className="capitalize text-ink-muted">{p.status.replace("_", " ")}</span>
                </div>
                <p className="mt-2 font-display text-lg font-bold italic text-charcoal">
                  {p.title}
                </p>
                <div className="mt-2.5">
                  <ProgressBar value={done} max={total} color="green" showValue={true} />
                </div>
              </button>
            );
          })}
        </div>

        {selected && (
          <ProjectDetailCard
            key={selected.id}
            project={selected}
            onToggleMilestone={(msId) => void toggleMilestone(selected, msId)}
            onUpdate={async (patch) => {
              if (patch.githubUrl && !isValidHttpUrl(patch.githubUrl)) {
                notify("Please enter a valid http(s) GitHub URL", "error");
                return;
              }
              if (patch.deploymentUrl && !isValidHttpUrl(patch.deploymentUrl)) {
                notify("Please enter a valid http(s) deployment URL", "error");
                return;
              }
              const ok = await updateProject(selected.id, patch);
              if (ok) notify("Project details saved");
            }}
            onDelete={() => setConfirmDeleteId(selected.id)}
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete project?"
        description="This removes the project and its milestones from Project Studio."
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            void deleteProject(confirmDeleteId);
            setSelectedId(null);
          }
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}

function ProjectDetailCard({
  project,
  onToggleMilestone,
  onUpdate,
  onDelete,
}: {
  project: ProjectItem;
  onToggleMilestone: (msId: string) => void;
  onUpdate: (patch: Partial<ProjectItem>) => Promise<void>;
  onDelete: () => void;
}) {
  const [githubUrl, setGithubUrl] = useState(project.githubUrl);
  const [deploymentUrl, setDeploymentUrl] = useState(project.deploymentUrl);
  const [debuggingNotes, setDebuggingNotes] = useState(project.debuggingNotes);
  const [finalReview, setFinalReview] = useState(project.finalReview);

  return (
    <PlannerCard tone="paper" tape="sky" tapePosition="right" className="space-y-4 lg:col-span-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-hand text-sm text-deep-green">{project.difficulty}</span>
          <h2 className="font-display text-2xl font-bold italic text-charcoal">
            {project.title}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">{project.description}</p>
        </div>
        <button
          type="button"
          aria-label="Delete project"
          onClick={onDelete}
          className="rounded-lg p-2 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="rounded-md border border-charcoal/40 bg-mint-soft px-2 py-0.5 text-xs text-charcoal"
          >
            {tech}
          </span>
        ))}
      </div>

      <div>
        <h3 className="font-medium text-charcoal">Milestones</h3>
        <ul className="mt-2 space-y-2">
          {project.milestones.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onToggleMilestone(m.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-charcoal/25 bg-cream px-3 py-2 text-left text-sm"
              >
                {m.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-deep-green" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-charcoal/50" />
                )}
                <span className={m.completed ? "line-through text-ink-muted" : "text-charcoal"}>
                  {m.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-charcoal">GitHub repo link</label>
          <div className="mt-1 flex gap-1.5">
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="planner-input min-w-0 flex-1 px-3 py-1.5 text-xs"
            />
            {githubUrl && isValidHttpUrl(githubUrl) && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open GitHub link"
                className="planner-btn bg-cream px-2"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-charcoal">Deployment link</label>
          <input
            type="url"
            value={deploymentUrl}
            onChange={(e) => setDeploymentUrl(e.target.value)}
            placeholder="https://..."
            className="planner-input mt-1 w-full px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-charcoal">Debugging notes</label>
        <textarea
          rows={2}
          value={debuggingNotes}
          onChange={(e) => setDebuggingNotes(e.target.value)}
          placeholder="Bugs faced and how you solved them..."
          className="planner-input mt-1 w-full px-3 py-2 text-xs"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-charcoal">Final review</label>
        <textarea
          rows={2}
          value={finalReview}
          onChange={(e) => setFinalReview(e.target.value)}
          placeholder="What would you improve in version 2?"
          className="planner-input mt-1 w-full px-3 py-2 text-xs"
        />
      </div>

      <button
        type="button"
        onClick={() =>
          void onUpdate({ githubUrl, deploymentUrl, debuggingNotes, finalReview })
        }
        className="planner-btn bg-yellow px-4 py-2 text-xs text-charcoal"
      >
        Save links & notes
      </button>
    </PlannerCard>
  );
}
