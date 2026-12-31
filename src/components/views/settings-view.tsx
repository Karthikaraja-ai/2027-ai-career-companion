"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Database, KeyRound, Loader2, Save, Wifi, AlertTriangle } from "lucide-react";
import { useCompanion } from "@/components/companion-provider";
import { PlannerCard, SectionHeading } from "@/components/planner-ui";

export function SettingsView() {
  const { db, status, updateProfile } = useCompanion();
  const [name, setName] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [secondaryGoal, setSecondaryGoal] = useState("");
  const [aiDailyMinutes, setAiDailyMinutes] = useState("90");
  const [nqtDailyMinutes, setNqtDailyMinutes] = useState("30");
  const [currentPhase, setCurrentPhase] = useState("");
  const [motto, setMotto] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<"english" | "tamil-english">("english");
  const [testingApi, setTestingApi] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    modelUsed?: string;
    usedFallback?: boolean;
    latencyMs?: number;
  } | null>(null);

  const handleTestConnection = async () => {
    setTestingApi(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/mentor/test", { method: "POST" });
      const data = await res.json();
      setTestResult({
        ok: Boolean(data.ok),
        message: data.message || (data.ok ? "Connected" : "Connection failed"),
        modelUsed: data.modelUsed,
        usedFallback: data.usedFallback,
        latencyMs: data.latencyMs,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "Network error testing API",
      });
    } finally {
      setTestingApi(false);
    }
  };

  useEffect(() => {
    if (!db) return;
    setName(db.profile.name);
    setPrimaryGoal(db.profile.primaryGoal);
    setSecondaryGoal(db.profile.secondaryGoal);
    setAiDailyMinutes(String(db.profile.aiDailyMinutes));
    setNqtDailyMinutes(String(db.profile.nqtDailyMinutes));
    setCurrentPhase(db.profile.currentPhase);
    setMotto(db.profile.motto);
    setPreferredLanguage(db.profile.preferredLanguage);
  }, [db]);

  if (!db) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const aiMins = Math.max(15, Number(aiDailyMinutes) || 90);
    const nqtMins = Math.max(0, Number(nqtDailyMinutes) || 30);
    await updateProfile({
      name: name.trim() || "Learner",
      primaryGoal: primaryGoal.trim(),
      secondaryGoal: secondaryGoal.trim(),
      aiDailyMinutes: aiMins,
      nqtDailyMinutes: nqtMins,
      dailyTargetMinutes: aiMins + nqtMins,
      currentPhase: currentPhase.trim(),
      motto: motto.trim(),
      preferredLanguage,
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        handLabel="Preferences & integrations"
        title="Settings & Setup"
        subtitle="Configure your 2027 goals, daily study split, and inspect honest connection status for Supabase and the AI Mentor."
        shadow="mint"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <PlannerCard tone="paper" tape="yellow" tapePosition="left" className="lg:col-span-7">
          <h2 className="font-display text-xl font-bold italic text-charcoal">
            Personal mission & study split
          </h2>
          <form onSubmit={handleSave} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="set-name" className="block text-xs font-medium text-charcoal">
                  Your name
                </label>
                <input
                  id="set-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-lang" className="block text-xs font-medium text-charcoal">
                  Default mentor language
                </label>
                <select
                  id="set-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as typeof preferredLanguage)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm"
                >
                  <option value="english">English (Simple)</option>
                  <option value="tamil-english">English + Tamil/Tanglish hints</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="set-primary" className="block text-xs font-medium text-charcoal">
                Primary career objective
              </label>
              <input
                id="set-primary"
                value={primaryGoal}
                onChange={(e) => setPrimaryGoal(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="set-secondary" className="block text-xs font-medium text-charcoal">
                  Parallel goal
                </label>
                <input
                  id="set-secondary"
                  value={secondaryGoal}
                  onChange={(e) => setSecondaryGoal(e.target.value)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-phase" className="block text-xs font-medium text-charcoal">
                  Current phase label
                </label>
                <input
                  id="set-phase"
                  value={currentPhase}
                  onChange={(e) => setCurrentPhase(e.target.value)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="set-ai-min" className="block text-xs font-medium text-charcoal">
                  AI Career daily (min)
                </label>
                <input
                  id="set-ai-min"
                  type="number"
                  min={15}
                  max={600}
                  value={aiDailyMinutes}
                  onChange={(e) => setAiDailyMinutes(e.target.value)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-nqt-min" className="block text-xs font-medium text-charcoal">
                  TCS NQT daily (min)
                </label>
                <input
                  id="set-nqt-min"
                  type="number"
                  min={0}
                  max={360}
                  value={nqtDailyMinutes}
                  onChange={(e) => setNqtDailyMinutes(e.target.value)}
                  className="planner-input mt-1 w-full px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-motto" className="block text-xs font-medium text-charcoal">
                Central motto
              </label>
              <input
                id="set-motto"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                className="planner-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <button type="submit" className="planner-btn bg-mint px-5 py-2 text-sm text-charcoal">
              <Save className="h-4 w-4" /> Save profile
            </button>
          </form>
        </PlannerCard>

        <div className="space-y-4 lg:col-span-5">
          <PlannerCard tone="sky" tape="pink" tapePosition="right">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold italic text-charcoal">
              <Database className="h-5 w-5" /> Database status
            </h2>
            <p className="mt-2 text-sm text-charcoal">
              Active mode:{" "}
              <strong>
                {status?.supabaseConfigured ? "Supabase PostgreSQL" : "Local JSON File (./data/companion-db.json)"}
              </strong>
            </p>
            <p className="mt-1.5 text-xs text-ink-secondary">
              Your tasks, lessons, notes, projects, and reviews persist on the server right now. To move to cloud Supabase with auth & RLS, run{" "}
              <code className="rounded bg-paper px-1 font-mono-code">supabase/schema.sql</code>{" "}
              and set <code className="font-mono-code">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono-code">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
              <code className="font-mono-code">.env.local</code>.
            </p>
          </PlannerCard>

          <PlannerCard tone="pink">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold italic text-charcoal">
              <KeyRound className="h-5 w-5" /> AI Mentor API status
            </h2>
            <dl className="mt-2 space-y-1 text-xs text-charcoal">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-secondary">Status</dt>
                <dd className="font-medium">
                  {status?.llmConfigured ? "Key configured" : "Not configured yet"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-secondary">Provider</dt>
                <dd className="font-medium uppercase">{status?.llmProvider || "gemini"}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-secondary">Primary model</dt>
                <dd className="font-mono-code font-medium">{status?.llmModel || "gemini-3.5-flash-lite"}</dd>
              </div>
              {status?.llmFallbackModel && (
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-secondary">Fallback model</dt>
                  <dd className="font-mono-code font-medium">{status.llmFallbackModel}</dd>
                </div>
              )}
            </dl>
            <p className="mt-2 text-xs text-ink-secondary">
              Secrets stay strictly server-side inside{" "}
              <code className="font-mono-code">/api/mentor</code>. Add{" "}
              <code className="font-mono-code">GEMINI_API_KEY</code> in{" "}
              <code className="font-mono-code">.env.local</code> and restart the server.
            </p>
            <button
              type="button"
              disabled={testingApi}
              onClick={() => void handleTestConnection()}
              className="planner-btn mt-3 w-full bg-paper px-3.5 py-2 text-xs text-charcoal"
            >
              {testingApi ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Testing connection...
                </>
              ) : (
                <>
                  <Wifi className="h-3.5 w-3.5" /> Test Gemini connection
                </>
              )}
            </button>
            {testResult && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border-2 border-charcoal p-2.5 text-xs ${
                  testResult.ok ? "bg-mint-soft" : "bg-coral-soft"
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-charcoal" />
                )}
                <div className="space-y-0.5 text-charcoal">
                  <p>{testResult.message}</p>
                  {testResult.modelUsed && (
                    <p className="font-mono-code text-[11px] text-ink-secondary">
                      Model: {testResult.modelUsed}
                      {testResult.usedFallback ? " (fallback)" : ""}
                      {testResult.latencyMs ? ` · ${testResult.latencyMs}ms` : ""}
                    </p>
                  )}
                </div>
              </div>
            )}
          </PlannerCard>
        </div>
      </div>
    </div>
  );
}
