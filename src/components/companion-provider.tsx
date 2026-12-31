"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  AgenticModuleProgress,
  AssessmentResult,
  CompanionDatabase,
  CompanionProfile,
  DailyTask,
  LearningNote,
  LeetCodeProblem,
  LessonProgress,
  MonthlyReview,
  NqtConfig,
  ProjectItem,
  RoadmapState,
  RoadmapStatus,
  SkillProficiency,
  SkillRecord,
  StudySession,
  SystemStatus,
} from "@/types/companion";
import { ToastBanner } from "@/components/planner-ui";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

interface CompanionContextValue {
  db: CompanionDatabase | null;
  status: SystemStatus | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  notify: (message: string, type?: ToastState["type"]) => void;
  updateProfile: (patch: Partial<CompanionProfile>) => Promise<boolean>;
  updateRoadmap: (patch: {
    activeMonthId?: string;
    activeWeekId?: string;
    monthStatus?: { id: string; status: RoadmapStatus };
    weekStatus?: { id: string; status: RoadmapStatus };
    topicToggle?: { key: string; completed: boolean };
  }) => Promise<boolean>;
  updateSkill: (patch: {
    id: string;
    proficiency?: SkillProficiency;
    practicalNotes?: string;
    addAssessmentScore?: number;
    logRevisionDate?: string;
  }) => Promise<boolean>;
  addLeetCodeProblem: (input: {
    number: number;
    title: string;
    difficulty: "Easy" | "Medium" | "Hard";
    topic: string;
    attempts: number;
    accepted: boolean;
    solutionApproach: string;
    solvedDate?: string | null;
  }) => Promise<boolean>;
  updateLeetCodeProblem: (
    id: string,
    patch: Partial<LeetCodeProblem> & { logRevisionDate?: string }
  ) => Promise<boolean>;
  deleteLeetCodeProblem: (id: string) => Promise<boolean>;
  addTask: (input: Omit<DailyTask, "id" | "completed" | "createdAt" | "completedAt">) => Promise<boolean>;
  updateTask: (id: string, patch: Partial<DailyTask>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  addStudySession: (input: Omit<StudySession, "id" | "createdAt">) => Promise<boolean>;
  deleteStudySession: (id: string) => Promise<boolean>;
  saveLessonProgress: (input: Partial<LessonProgress> & { lessonId: string; subjectSlug: string }) => Promise<boolean>;
  saveAgenticProgress: (input: Partial<AgenticModuleProgress> & { moduleId: string }) => Promise<boolean>;
  saveAssessmentResult: (input: Omit<AssessmentResult, "id" | "accuracy" | "createdAt">) => Promise<boolean>;
  saveNqtConfig: (config: NqtConfig) => Promise<boolean>;
  addProject: (input: {
    title: string;
    description: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    technologies: string[];
    objectives: string[];
    milestones: string[];
  }) => Promise<boolean>;
  updateProject: (id: string, patch: Partial<ProjectItem>) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  addNote: (input: Omit<LearningNote, "id" | "revisionCount" | "createdAt" | "updatedAt">) => Promise<boolean>;
  updateNote: (id: string, patch: Partial<LearningNote>) => Promise<boolean>;
  deleteNote: (id: string) => Promise<boolean>;
  saveMonthlyReview: (input: Omit<MonthlyReview, "id" | "updatedAt">) => Promise<boolean>;
  sendMentorMessage: (input: {
    conversationId?: string;
    subject: string;
    languageMode: "english" | "tamil-english";
    message: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    configured?: boolean;
    conversationId?: string;
    model?: string;
    usedFallback?: boolean;
    toolsUsed?: string[];
  }>;
  deleteConversation: (id: string) => Promise<boolean>;
}

const CompanionContext = createContext<CompanionContextValue | null>(null);

export function CompanionProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<CompanionDatabase | null>(null);
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((message: string, type: ToastState["type"] = "success") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load companion data");
      const data = (await res.json()) as { db: CompanionDatabase; status: SystemStatus };
      setDb(data.db);
      setStatus(data.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateProfile: CompanionContextValue["updateProfile"] = useCallback(
    async (patch) => {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        notify("Failed to save profile settings", "error");
        return false;
      }
      const { profile } = (await res.json()) as { profile: CompanionProfile };
      setDb((prev) => (prev ? { ...prev, profile } : prev));
      notify("Profile settings saved");
      return true;
    },
    [notify]
  );

  const updateRoadmap: CompanionContextValue["updateRoadmap"] = useCallback(
    async (patch) => {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        notify("Could not save roadmap update", "error");
        return false;
      }
      const { roadmap } = (await res.json()) as { roadmap: RoadmapState };
      setDb((prev) => (prev ? { ...prev, roadmap } : prev));
      return true;
    },
    [notify]
  );

  const updateSkill: CompanionContextValue["updateSkill"] = useCallback(
    async (patch) => {
      const res = await fetch("/api/skills", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        notify("Could not save skill update", "error");
        return false;
      }
      const { skill } = (await res.json()) as { skill: SkillRecord };
      setDb((prev) =>
        prev ? { ...prev, skills: prev.skills.map((s) => (s.id === skill.id ? skill : s)) } : prev
      );
      notify(`${skill.name} updated`);
      return true;
    },
    [notify]
  );

  const addLeetCodeProblem: CompanionContextValue["addLeetCodeProblem"] = useCallback(
    async (input) => {
      const res = await fetch("/api/leetcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not add coding problem", "error");
        return false;
      }
      const { problem } = (await res.json()) as { problem: LeetCodeProblem };
      setDb((prev) =>
        prev ? { ...prev, leetcodeProblems: [problem, ...prev.leetcodeProblems] } : prev
      );
      notify(`Saved #${problem.number} ${problem.title}`);
      return true;
    },
    [notify]
  );

  const updateLeetCodeProblem: CompanionContextValue["updateLeetCodeProblem"] = useCallback(
    async (id, patch) => {
      const res = await fetch("/api/leetcode", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) {
        notify("Could not update problem", "error");
        return false;
      }
      const { problem } = (await res.json()) as { problem: LeetCodeProblem };
      setDb((prev) =>
        prev
          ? {
              ...prev,
              leetcodeProblems: prev.leetcodeProblems.map((p) => (p.id === id ? problem : p)),
            }
          : prev
      );
      return true;
    },
    [notify]
  );

  const deleteLeetCodeProblem: CompanionContextValue["deleteLeetCodeProblem"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/leetcode?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not delete problem", "error");
        return false;
      }
      setDb((prev) =>
        prev
          ? { ...prev, leetcodeProblems: prev.leetcodeProblems.filter((p) => p.id !== id) }
          : prev
      );
      notify("Problem removed", "info");
      return true;
    },
    [notify]
  );

  const addTask: CompanionContextValue["addTask"] = useCallback(
    async (input) => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        notify(d.error || "Could not create task", "error");
        return false;
      }
      const { task } = (await res.json()) as { task: DailyTask };
      setDb((prev) => (prev ? { ...prev, tasks: [task, ...prev.tasks] } : prev));
      notify("Task added to planner");
      return true;
    },
    [notify]
  );

  const updateTask: CompanionContextValue["updateTask"] = useCallback(
    async (id, patch) => {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) {
        notify("Could not update task", "error");
        return false;
      }
      const { task } = (await res.json()) as { task: DailyTask };
      setDb((prev) =>
        prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === id ? task : t)) } : prev
      );
      return true;
    },
    [notify]
  );

  const deleteTask: CompanionContextValue["deleteTask"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not delete task", "error");
        return false;
      }
      setDb((prev) => (prev ? { ...prev, tasks: prev.tasks.filter((t) => t.id !== id) } : prev));
      notify("Task removed", "info");
      return true;
    },
    [notify]
  );

  const addStudySession: CompanionContextValue["addStudySession"] = useCallback(
    async (input) => {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not log study session", "error");
        return false;
      }
      const { session } = (await res.json()) as { session: StudySession };
      setDb((prev) =>
        prev ? { ...prev, studySessions: [session, ...prev.studySessions] } : prev
      );
      notify(`Logged ${session.minutes} min of ${session.track}`);
      return true;
    },
    [notify]
  );

  const deleteStudySession: CompanionContextValue["deleteStudySession"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/sessions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not remove session", "error");
        return false;
      }
      setDb((prev) =>
        prev ? { ...prev, studySessions: prev.studySessions.filter((s) => s.id !== id) } : prev
      );
      notify("Session deleted", "info");
      return true;
    },
    [notify]
  );

  const saveLessonProgress: CompanionContextValue["saveLessonProgress"] = useCallback(
    async (input) => {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not save lesson progress", "error");
        return false;
      }
      const { progress } = (await res.json()) as { progress: LessonProgress };
      setDb((prev) =>
        prev
          ? {
              ...prev,
              lessonProgress: { ...prev.lessonProgress, [progress.lessonId]: progress },
            }
          : prev
      );
      if (input.completed) notify("Lesson marked complete");
      return true;
    },
    [notify]
  );

  const saveAgenticProgress: CompanionContextValue["saveAgenticProgress"] = useCallback(
    async (input) => {
      const res = await fetch("/api/agentic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not save module progress", "error");
        return false;
      }
      const { progress } = (await res.json()) as { progress: AgenticModuleProgress };
      setDb((prev) =>
        prev
          ? {
              ...prev,
              agenticProgress: { ...prev.agenticProgress, [progress.moduleId]: progress },
            }
          : prev
      );
      notify("Agentic module updated");
      return true;
    },
    [notify]
  );

  const saveAssessmentResult: CompanionContextValue["saveAssessmentResult"] = useCallback(
    async (input) => {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not save assessment result", "error");
        return false;
      }
      const { result } = (await res.json()) as { result: AssessmentResult };
      setDb((prev) =>
        prev ? { ...prev, assessmentResults: [result, ...prev.assessmentResults] } : prev
      );
      notify(`Score saved: ${result.accuracy}%`);
      return true;
    },
    [notify]
  );

  const saveNqtConfig: CompanionContextValue["saveNqtConfig"] = useCallback(
    async (config) => {
      const res = await fetch("/api/assessments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) {
        notify("Could not save NQT pattern", "error");
        return false;
      }
      const { nqtConfig } = (await res.json()) as { nqtConfig: NqtConfig };
      setDb((prev) => (prev ? { ...prev, nqtConfig } : prev));
      notify("TCS NQT exam pattern updated");
      return true;
    },
    [notify]
  );

  const addProject: CompanionContextValue["addProject"] = useCallback(
    async (input) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not create project", "error");
        return false;
      }
      const { project } = (await res.json()) as { project: ProjectItem };
      setDb((prev) => (prev ? { ...prev, projects: [project, ...prev.projects] } : prev));
      notify("Project added to Studio");
      return true;
    },
    [notify]
  );

  const updateProject: CompanionContextValue["updateProject"] = useCallback(
    async (id, patch) => {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) {
        notify("Could not save project update", "error");
        return false;
      }
      const { project } = (await res.json()) as { project: ProjectItem };
      setDb((prev) =>
        prev ? { ...prev, projects: prev.projects.map((p) => (p.id === id ? project : p)) } : prev
      );
      return true;
    },
    [notify]
  );

  const deleteProject: CompanionContextValue["deleteProject"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not delete project", "error");
        return false;
      }
      setDb((prev) =>
        prev ? { ...prev, projects: prev.projects.filter((p) => p.id !== id) } : prev
      );
      notify("Project removed", "info");
      return true;
    },
    [notify]
  );

  const addNote: CompanionContextValue["addNote"] = useCallback(
    async (input) => {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not save note", "error");
        return false;
      }
      const { note } = (await res.json()) as { note: LearningNote };
      setDb((prev) => (prev ? { ...prev, notes: [note, ...prev.notes] } : prev));
      notify("Note saved to journal");
      return true;
    },
    [notify]
  );

  const updateNote: CompanionContextValue["updateNote"] = useCallback(
    async (id, patch) => {
      const res = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) {
        notify("Could not update note", "error");
        return false;
      }
      const { note } = (await res.json()) as { note: LearningNote };
      setDb((prev) =>
        prev ? { ...prev, notes: prev.notes.map((n) => (n.id === id ? note : n)) } : prev
      );
      return true;
    },
    [notify]
  );

  const deleteNote: CompanionContextValue["deleteNote"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/notes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not delete note", "error");
        return false;
      }
      setDb((prev) => (prev ? { ...prev, notes: prev.notes.filter((n) => n.id !== id) } : prev));
      notify("Note deleted", "info");
      return true;
    },
    [notify]
  );

  const saveMonthlyReview: CompanionContextValue["saveMonthlyReview"] = useCallback(
    async (input) => {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        notify("Could not save monthly review", "error");
        return false;
      }
      const { review } = (await res.json()) as { review: MonthlyReview };
      setDb((prev) => {
        if (!prev) return prev;
        const exists = prev.monthlyReviews.some((r) => r.month === review.month);
        return {
          ...prev,
          monthlyReviews: exists
            ? prev.monthlyReviews.map((r) => (r.month === review.month ? review : r))
            : [review, ...prev.monthlyReviews],
        };
      });
      notify(`Saved review for ${review.month}`);
      return true;
    },
    [notify]
  );

  const sendMentorMessage: CompanionContextValue["sendMentorMessage"] = useCallback(
    async (input) => {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          configured: data.configured,
          error: data.error || "Unable to reach AI Mentor",
        };
      }
      const conv = data.conversation;
      setDb((prev) => {
        if (!prev) return prev;
        const exists = prev.conversations.some((c) => c.id === conv.id);
        return {
          ...prev,
          conversations: exists
            ? prev.conversations.map((c) => (c.id === conv.id ? conv : c))
            : [conv, ...prev.conversations],
        };
      });
      return {
        ok: true,
        configured: true,
        conversationId: conv.id,
        model: data.model,
        usedFallback: data.usedFallback,
        toolsUsed: data.toolsUsed,
      };
    },
    []
  );

  const deleteConversation: CompanionContextValue["deleteConversation"] = useCallback(
    async (id) => {
      const res = await fetch(`/api/mentor?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Could not delete conversation", "error");
        return false;
      }
      setDb((prev) =>
        prev
          ? { ...prev, conversations: prev.conversations.filter((c) => c.id !== id) }
          : prev
      );
      notify("Conversation deleted", "info");
      return true;
    },
    [notify]
  );

  return (
    <CompanionContext.Provider
      value={{
        db,
        status,
        loading,
        error,
        refresh,
        notify,
        updateProfile,
        updateRoadmap,
        updateSkill,
        addLeetCodeProblem,
        updateLeetCodeProblem,
        deleteLeetCodeProblem,
        addTask,
        updateTask,
        deleteTask,
        addStudySession,
        deleteStudySession,
        saveLessonProgress,
        saveAgenticProgress,
        saveAssessmentResult,
        saveNqtConfig,
        addProject,
        updateProject,
        deleteProject,
        addNote,
        updateNote,
        deleteNote,
        saveMonthlyReview,
        sendMentorMessage,
        deleteConversation,
      }}
    >
      {children}
      {toast && (
        <ToastBanner
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </CompanionContext.Provider>
  );
}

export function useCompanion() {
  const ctx = useContext(CompanionContext);
  if (!ctx) throw new Error("useCompanion must be used inside CompanionProvider");
  return ctx;
}
