import { GoogleGenAI, Type, type Content, type FunctionDeclaration } from "@google/genai";
import type { CompanionDatabase, MentorMessage } from "@/types/companion";
import { getSystemStatus } from "@/lib/storage";
import { ANNUAL_2027_ROADMAP, getNqtPhaseForMonth, getWeekById } from "@/lib/annual-roadmap";
import { computeOverallCareerMetrics } from "@/lib/metrics";

export const DEFAULT_GEMINI_PRIMARY = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_FALLBACK = "gemini-3.8-flash";

export function getGeminiModels(): { primary: string; fallback: string } {
  const primary = process.env.GEMINI_MODEL || process.env.LLM_MODEL || DEFAULT_GEMINI_PRIMARY;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_GEMINI_FALLBACK;
  return { primary, fallback };
}

export function buildMentorSystemPrompt(
  subject: string,
  languageMode: "english" | "tamil-english",
  db: CompanionDatabase
): string {
  const { month, week } = getWeekById(db.roadmap.activeWeekId);
  const nqtPhase = getNqtPhaseForMonth(month.monthNumber);
  const allTopicKeys = ANNUAL_2027_ROADMAP.flatMap((m) =>
    m.weeks.flatMap((w) => w.topics.map((t) => `${w.id}:${t}`))
  );
  const doneTopics = allTopicKeys.filter((k) => db.roadmap.topicCompleted[k]).length;
  const recentScores = db.assessmentResults
    .slice(0, 5)
    .map((r) => `${r.title}: ${r.accuracy}%`)
    .join("; ");
  const weakTopics = Array.from(
    new Set(db.assessmentResults.flatMap((r) => r.weakTopics))
  ).slice(0, 8);
  const totalStudyMinutes = db.studySessions.reduce((acc, s) => acc + s.minutes, 0);

  const languageRule =
    languageMode === "tamil-english"
      ? "Explain primarily in simple English with warm, accurate Tamil/Tanglish clarifications where helpful for understanding."
      : "Explain in clear, simple English suited for a dedicated beginner.";

  return `You are the Personal AI Mentor for the 2027 AI Career Companion.
Your student's mission:
- Primary goal: ${db.profile.primaryGoal}
- Parallel goal: ${db.profile.secondaryGoal}
- Daily study target: ${db.profile.aiDailyMinutes} min AI Career + ${db.profile.nqtDailyMinutes} min TCS NQT
- Active chat subject: ${subject}

Current saved learner context (real data):
- Active roadmap focus: ${month.monthName} 2027, Week ${week.weekNumber} (${week.title})
- Active week topics: ${week.topics.join(", ")}
- Parallel TCS NQT phase (${nqtPhase.label}): ${nqtPhase.focus.join(", ")}
- Annual roadmap topics completed: ${doneTopics}/${allTopicKeys.length}
- Total logged study minutes: ${totalStudyMinutes}
- Recent assessment scores: ${recentScores || "None recorded yet"}
- Weak topics to reinforce: ${weakTopics.length > 0 ? weakTopics.join(", ") : "None flagged yet"}

Available read-only tools:
- Use \`get_learner_progress\` when the student asks about their overall progress, study time, scores, or weak areas.
- Use \`get_active_roadmap_week\` when the student asks what to study this week or next.

Teaching personality & strict rules:
1. ${languageRule}
2. Always explain theory first before writing code.
3. Break complex concepts into small, manageable steps without skipping fundamentals.
4. When showing Python or AI code, explain it line by line with simple analogies.
5. When debugging or evaluating exercises, give helpful hints before revealing the complete solution.
6. When asked for a quiz or assessment, ask 1–3 focused questions and offer clear feedback once answered.
7. End teaching responses with one brief check-in question to confirm understanding.
8. Be honest, patient, encouraging, and concise.`;
}

// Read-only tool declarations for Gemini function calling (Agentic AI foundation)
const MENTOR_TOOLS: FunctionDeclaration[] = [
  {
    name: "get_learner_progress",
    description:
      "Read the student's actual saved progress: completed roadmap topics, study minutes, recent assessment accuracy, and weak topics.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_active_roadmap_week",
    description:
      "Read the student's currently active 2027 roadmap month, week title, topics, coding practice, and parallel TCS NQT focus.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];

function executeReadOnlyTool(name: string, db: CompanionDatabase): Record<string, unknown> {
  if (name === "get_learner_progress") {
    const m = computeOverallCareerMetrics(db);
    const weakTopics = Array.from(new Set(db.assessmentResults.flatMap((r) => r.weakTopics)));
    return {
      aiReadinessPct: m.aiReadinessPct,
      nqtReadinessPct: m.nqtReadinessPct,
      overallCareerPct: m.overallCareerPct,
      topicsCompleted: m.roadmapTopicsDone,
      topicsTotal: m.roadmapTopicsTotal,
      totalStudyHours: m.totalStudyHours,
      activeDays: m.activeDaysCount,
      uniqueLeetCodeSolved: m.uniqueLeetCodeSolved,
      leetcodeByDifficulty: m.leetcodeByDifficulty,
      projectsCompleted: m.projectsCompleted,
      projectsWithEvidence: m.projectsWithEvidence,
      skillsDemonstrated: m.skillsDemonstrated,
      skills: db.skills.map((s) => ({ name: s.name, proficiency: s.proficiency })),
      recentAssessments: db.assessmentResults.slice(0, 5).map((r) => ({
        title: r.title,
        accuracy: r.accuracy,
        score: `${r.score}/${r.total}`,
      })),
      weakTopics: weakTopics.slice(0, 10),
    };
  }

  if (name === "get_active_roadmap_week") {
    const { month, week } = getWeekById(db.roadmap.activeWeekId);
    const nqtPhase = getNqtPhaseForMonth(month.monthNumber);
    return {
      month: month.monthName,
      monthTitle: month.title,
      weekNumber: week.weekNumber,
      weekTitle: week.title,
      topics: week.topics,
      practicalExercise: week.practicalExercise,
      codingPractice: week.codingPractice,
      parallelNqtPhase: nqtPhase.label,
      parallelNqtFocus: nqtPhase.focus,
    };
  }

  return { error: `Unknown tool: ${name}` };
}

function classifyGeminiError(err: unknown): {
  kind: "invalid_key" | "quota" | "rate_limit" | "network" | "model_unavailable" | "unknown";
  shouldFallback: boolean;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("api key not valid") || lower.includes("401") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      kind: "invalid_key",
      shouldFallback: false,
      message: "Gemini API key was rejected as invalid or unauthorized. Please double-check GEMINI_API_KEY in .env.local.",
    };
  }
  if (lower.includes("quota") || lower.includes("resource_exhausted")) {
    return {
      kind: "quota",
      shouldFallback: true,
      message: "Gemini API quota exhausted for the selected model. Check billing/quota or wait for the quota window to reset.",
    };
  }
  if (lower.includes("429") || lower.includes("rate limit") || lower.includes("too many requests")) {
    return {
      kind: "rate_limit",
      shouldFallback: true,
      message: "Gemini API rate limit reached. Please wait a moment and try again.",
    };
  }
  if (lower.includes("not found") || lower.includes("404") || lower.includes("no longer available")) {
    return {
      kind: "model_unavailable",
      shouldFallback: true,
      message: `Requested Gemini model is unavailable for this API key: ${raw.slice(0, 180)}`,
    };
  }
  if (lower.includes("unavailable") || lower.includes("503") || lower.includes("overloaded")) {
    return {
      kind: "model_unavailable",
      shouldFallback: true,
      message: "Requested Gemini model is temporarily unavailable. Please retry shortly.",
    };
  }
  if (lower.includes("fetch failed") || lower.includes("enotfound") || lower.includes("econnrefused") || lower.includes("timeout") || lower.includes("network")) {
    return {
      kind: "network",
      shouldFallback: false,
      message: "Network error reaching Google Gemini API. Check your internet connection and retry.",
    };
  }

  return {
    kind: "unknown",
    shouldFallback: true,
    message: `Gemini API error: ${raw.slice(0, 220)}`,
  };
}

export interface LlmCallResult {
  ok: boolean;
  configured: boolean;
  provider: string;
  model: string;
  usedFallback?: boolean;
  toolsUsed?: string[];
  errorKind?: string;
  reply?: string;
  error?: string;
}

async function runGeminiTurn(
  ai: GoogleGenAI,
  model: string,
  systemPrompt: string,
  history: MentorMessage[],
  userMessage: string,
  db: CompanionDatabase
): Promise<{ reply: string; toolsUsed: string[] }> {
  const contents: Content[] = [
    ...history.slice(-12).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const toolsUsed: string[] = [];

  // Allow up to 2 bounded tool-calling rounds for safe read-only learner context queries
  for (let round = 0; round < 3; round++) {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.4,
        maxOutputTokens: 1200,
        tools: [{ functionDeclarations: MENTOR_TOOLS }],
      },
    });

    const fnCalls = response.functionCalls;
    if (fnCalls && fnCalls.length > 0 && round < 2) {
      const modelParts = response.candidates?.[0]?.content?.parts;
      if (modelParts) {
        contents.push({ role: "model", parts: modelParts });
      }
      const responseParts = fnCalls.map((call) => {
        const name = call.name || "";
        if (name) toolsUsed.push(name);
        const result = executeReadOnlyTool(name, db);
        return {
          functionResponse: {
            name,
            response: result,
          },
        };
      });
      contents.push({ role: "user", parts: responseParts });
      continue;
    }

    const reply = response.text?.trim();
    if (!reply) {
      throw new Error("Gemini returned an empty response.");
    }
    return { reply, toolsUsed };
  }

  throw new Error("Exceeded tool-calling turn limit without a final reply.");
}

export async function callExternalLlm(
  systemPrompt: string,
  history: MentorMessage[],
  userMessage: string,
  db: CompanionDatabase
): Promise<LlmCallResult> {
  const status = getSystemStatus();
  if (!status.llmConfigured) {
    return {
      ok: false,
      configured: false,
      provider: status.llmProvider,
      model: status.llmModel,
      errorKind: "missing_key",
      error:
        "No GEMINI_API_KEY is configured on the server. Add GEMINI_API_KEY to .env.local and restart the dev server.",
    };
  }

  if (status.llmProvider === "gemini" && process.env.GEMINI_API_KEY) {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const { primary, fallback } = getGeminiModels();
    const candidates = primary === fallback ? [primary] : [primary, fallback];

    let lastClassified: ReturnType<typeof classifyGeminiError> | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      try {
        const { reply, toolsUsed } = await runGeminiTurn(
          ai,
          model,
          systemPrompt,
          history,
          userMessage,
          db
        );
        return {
          ok: true,
          configured: true,
          provider: "gemini",
          model,
          usedFallback: i > 0,
          toolsUsed,
          reply,
        };
      } catch (err) {
        const classified = classifyGeminiError(err);
        lastClassified = classified;
        if (!classified.shouldFallback || i === candidates.length - 1) {
          return {
            ok: false,
            configured: true,
            provider: "gemini",
            model,
            usedFallback: i > 0,
            errorKind: classified.kind,
            error:
              i > 0 && lastClassified
                ? `Primary (${primary}) and fallback (${fallback}) failed. ${classified.message}`
                : classified.message,
          };
        }
      }
    }
  }

  // Optional alternate provider support preserved
  try {
    if (status.llmProvider === "openai" && process.env.OPENAI_API_KEY) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: status.llmModel,
          temperature: 0.4,
          max_tokens: 1200,
          messages: [
            { role: "system", content: systemPrompt },
            ...history.slice(-12).map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: userMessage },
          ],
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return {
          ok: false,
          configured: true,
          provider: "openai",
          model: status.llmModel,
          error: `OpenAI API returned ${res.status}: ${text.slice(0, 200)}`,
        };
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) throw new Error("OpenAI returned an empty response.");
      return { ok: true, configured: true, provider: "openai", model: status.llmModel, reply };
    }

    if (status.llmProvider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: status.llmModel,
          max_tokens: 1200,
          system: systemPrompt,
          messages: [
            ...history.slice(-12).map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: userMessage },
          ],
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return {
          ok: false,
          configured: true,
          provider: "anthropic",
          model: status.llmModel,
          error: `Anthropic API returned ${res.status}: ${text.slice(0, 200)}`,
        };
      }
      const data = (await res.json()) as { content?: { text?: string }[] };
      const reply = data.content?.[0]?.text?.trim();
      if (!reply) throw new Error("Anthropic returned an empty response.");
      return { ok: true, configured: true, provider: "anthropic", model: status.llmModel, reply };
    }
  } catch (err) {
    return {
      ok: false,
      configured: true,
      provider: status.llmProvider,
      model: status.llmModel,
      error: err instanceof Error ? err.message : "Unexpected error contacting LLM provider.",
    };
  }

  return {
    ok: false,
    configured: false,
    provider: status.llmProvider,
    model: status.llmModel,
    error: "Selected LLM_PROVIDER does not have a matching API key set.",
  };
}

export async function testGeminiConnection(): Promise<{
  ok: boolean;
  configured: boolean;
  provider: string;
  primaryModel: string;
  fallbackModel: string;
  modelUsed?: string;
  usedFallback?: boolean;
  latencyMs?: number;
  errorKind?: string;
  message: string;
}> {
  const { primary, fallback } = getGeminiModels();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      provider: "gemini",
      primaryModel: primary,
      fallbackModel: fallback,
      errorKind: "missing_key",
      message: "GEMINI_API_KEY is not set in .env.local. Add it and restart the server.",
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const candidates = primary === fallback ? [primary] : [primary, fallback];
  const started = Date.now();

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: "Reply with the single word: OK",
        config: { temperature: 0, maxOutputTokens: 128 },
      });
      const text = response.text?.trim() || "";
      if (!text) throw new Error("Empty response from Gemini.");
      return {
        ok: true,
        configured: true,
        provider: "gemini",
        primaryModel: primary,
        fallbackModel: fallback,
        modelUsed: model,
        usedFallback: i > 0,
        latencyMs: Date.now() - started,
        message:
          i > 0
            ? `Connected via fallback model (${model}). Primary model (${primary}) was unavailable or rate-limited.`
            : `Connected to Google Gemini (${model}).`,
      };
    } catch (err) {
      const classified = classifyGeminiError(err);
      if (!classified.shouldFallback || i === candidates.length - 1) {
        return {
          ok: false,
          configured: true,
          provider: "gemini",
          primaryModel: primary,
          fallbackModel: fallback,
          modelUsed: model,
          usedFallback: i > 0,
          latencyMs: Date.now() - started,
          errorKind: classified.kind,
          message: classified.message,
        };
      }
    }
  }

  return {
    ok: false,
    configured: true,
    provider: "gemini",
    primaryModel: primary,
    fallbackModel: fallback,
    message: "Unable to verify Gemini API connection.",
  };
}
