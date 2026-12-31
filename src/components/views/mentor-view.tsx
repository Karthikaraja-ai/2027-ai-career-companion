"use client";

import React, { useState } from "react";
import { AlertTriangle, MessageSquarePlus, Send, Sparkles, Trash2 } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { ACADEMY_SUBJECTS } from "@/lib/curriculum";
import {
  ConfirmDialog,
  EmptyState,
  PlannerCard,
  SectionHeading,
} from "@/components/planner-ui";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Explain Python dictionaries using a simple real-world example.",
  "Quiz me with 1 beginner MCQ on loops and wait for my answer.",
  "Give me a hint (not the full answer) for reversing a string without slicing.",
  "How does a Python function connect to AI agent tool calling?",
];

export function MentorView() {
  const { db, status, sendMentorMessage, deleteConversation } = useCompanion();
  const [selectedConvId, setSelectedConvId] = useState<string | undefined>(undefined);
  const [subject, setSubject] = useState("Python Programming");
  const [languageMode, setLanguageMode] = useState<"english" | "tamil-english">("english");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastModel, setLastModel] = useState<{ model: string; usedFallback?: boolean } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!db) return null;

  const activeConv = selectedConvId
    ? db.conversations.find((c) => c.id === selectedConvId)
    : undefined;

  const handleSend = async (textOverride?: string) => {
    const message = (textOverride ?? draft).trim();
    if (!message || sending) return;
    setSending(true);
    setApiError(null);
    const result = await sendMentorMessage({
      conversationId: activeConv?.id,
      subject,
      languageMode,
      message,
    });
    setSending(false);
    if (!result.ok) {
      setApiError(result.error || "Unable to reach AI Mentor.");
      return;
    }
    setDraft("");
    if (result.model) {
      setLastModel({ model: result.model, usedFallback: result.usedFallback });
    }
    if (result.conversationId) {
      setSelectedConvId(result.conversationId);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Patient personal teacher"
        title="Personal AI Mentor"
        subtitle="Real server-side LLM integration using your saved lesson progress and weak topics. Never fakes responses."
        shadow="pink"
      />

      {!status?.llmConfigured && (
        <PlannerCard tone="yellow" tape="coral" tapePosition="left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-charcoal" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-charcoal">
                LLM API key required to activate live tutoring
              </p>
              <p className="text-xs text-ink-secondary">
                No hardcoded fake responses are used. Copy{" "}
                <code className="rounded bg-paper px-1.5 py-0.5 font-mono-code">.env.example</code>{" "}
                to{" "}
                <code className="rounded bg-paper px-1.5 py-0.5 font-mono-code">.env.local</code>,
                add your <code className="font-mono-code">GEMINI_API_KEY</code>,{" "}
                <code className="font-mono-code">OPENAI_API_KEY</code>, or{" "}
                <code className="font-mono-code">ANTHROPIC_API_KEY</code>, and restart the server.
              </p>
            </div>
          </div>
        </PlannerCard>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversation History */}
        <PlannerCard soft tone="paper" className="lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold italic text-charcoal">History</h2>
            <button
              type="button"
              onClick={() => {
                setSelectedConvId(undefined);
                setApiError(null);
              }}
              className="planner-btn bg-mint px-2.5 py-1 text-xs text-charcoal"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" /> New chat
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {db.conversations.length === 0 ? (
              <p className="rounded-lg border border-dashed border-charcoal/25 p-4 text-center text-xs text-ink-muted">
                No saved chats yet. Start a conversation once your API key is configured.
              </p>
            ) : (
              db.conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    "flex items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors",
                    conv.id === selectedConvId
                      ? "border-charcoal bg-yellow-soft"
                      : "border-charcoal/20 bg-cream/60 hover:bg-cream"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedConvId(conv.id);
                      setSubject(conv.subject);
                      setLanguageMode(conv.languageMode);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-xs font-medium text-charcoal">{conv.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">{conv.subject}</p>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete conversation"
                    onClick={() => setConfirmDeleteId(conv.id)}
                    className="rounded p-1 text-ink-muted hover:bg-coral-soft hover:text-charcoal"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </PlannerCard>

        {/* Active Chat Workspace */}
        <PlannerCard tone="paper" className="flex flex-col lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 border-b border-dashed border-charcoal/25 pb-3">
            <select
              aria-label="Mentor subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="planner-input px-3 py-1.5 text-xs sm:text-sm"
            >
              {ACADEMY_SUBJECTS.map((s) => (
                <option key={s.slug} value={s.title}>
                  {s.title}
                </option>
              ))}
              <option value="TCS NQT Preparation">TCS NQT Preparation</option>
            </select>

            <select
              aria-label="Explanation language mode"
              value={languageMode}
              onChange={(e) => setLanguageMode(e.target.value as typeof languageMode)}
              className="planner-input px-3 py-1.5 text-xs sm:text-sm"
            >
              <option value="english">English (Simple)</option>
              <option value="tamil-english">English + Tamil/Tanglish hints</option>
            </select>
            <span className="ml-auto rounded-lg border border-charcoal/30 bg-cream px-2.5 py-1 font-mono-code text-[11px] text-ink-secondary">
              {lastModel
                ? `${lastModel.model}${lastModel.usedFallback ? " (fallback)" : ""}`
                : status?.llmModel || "gemini-3.5-flash-lite"}
            </span>
          </div>

          <div className="my-4 min-h-[280px] max-h-[460px] flex-1 space-y-3 overflow-y-auto pr-1">
            {!activeConv || activeConv.messages.length === 0 ? (
              <div className="space-y-4">
                <EmptyState
                  title="Ask your first question"
                  description="Your mentor explains theory before code, gives hints before full solutions, and checks understanding step by step."
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDraft(q)}
                      className="rounded-xl border border-charcoal/25 bg-cream px-3 py-2 text-left text-xs text-charcoal hover:bg-sky-soft"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConv.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[88%] rounded-2xl border-2 border-charcoal px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                    msg.role === "user"
                      ? "ml-auto bg-sky-soft text-charcoal"
                      : "mr-auto bg-mint-soft text-charcoal"
                  )}
                >
                  <p className="mb-1 flex items-center gap-1.5 font-hand text-xs text-ink-secondary">
                    {msg.role === "assistant" && <Sparkles className="h-3.5 w-3.5" />}
                    {msg.role === "user" ? "You" : "AI Mentor"}
                  </p>
                  {msg.content}
                </div>
              ))
            )}
          </div>

          {apiError && (
            <div className="mb-3 rounded-xl border-2 border-charcoal bg-coral-soft px-3 py-2 text-xs text-charcoal">
              {apiError}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a doubt, paste code for hints, or request a quiz..."
              className="planner-input flex-1 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="planner-btn bg-yellow px-4 py-2.5 text-sm text-charcoal"
            >
              <Send className="h-4 w-4" /> {sending ? "Thinking..." : "Send"}
            </button>
          </form>
        </PlannerCard>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete conversation?"
        description="This removes the selected chat history from your saved journal."
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            void deleteConversation(confirmDeleteId);
            if (selectedConvId === confirmDeleteId) setSelectedConvId(undefined);
          }
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}
