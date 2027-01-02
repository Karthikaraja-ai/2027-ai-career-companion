import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { CompanionDatabase, SkillRecord, SystemStatus } from "@/types/companion";
import { DEFAULT_NQT_CONFIG } from "@/lib/nqt-data";

// Use writable /tmp on serverless read-only filesystems (e.g. Vercel without Supabase yet)
const DATA_DIR =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "2027-ai-career-companion-data")
    : path.join(process.cwd(), "data");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const DB_FILE = path.join(DATA_DIR, "companion-db.json");

export function createDefaultSkills(): SkillRecord[] {
  const now = "2027-01-01T00:00:00.000Z";
  const items: { id: string; name: string; group: "Core AI" | "Engineering" }[] = [
    { id: "skill-python", name: "Python", group: "Core AI" },
    { id: "skill-math-stats", name: "Mathematics and Statistics", group: "Core AI" },
    { id: "skill-ml", name: "Machine Learning", group: "Core AI" },
    { id: "skill-dl", name: "Deep Learning", group: "Core AI" },
    { id: "skill-genai", name: "Generative AI", group: "Core AI" },
    { id: "skill-agentic", name: "Agentic AI", group: "Core AI" },
    { id: "skill-apis", name: "APIs and Backend Development", group: "Engineering" },
    { id: "skill-sql", name: "SQL and Databases", group: "Engineering" },
    { id: "skill-git", name: "Git and GitHub", group: "Engineering" },
    { id: "skill-deploy", name: "Deployment and Testing", group: "Engineering" },
  ];
  return items.map((s) => ({
    ...s,
    proficiency: "not_started",
    assessmentScores: [],
    practicalNotes: "",
    revisionDates: [],
    updatedAt: now,
  }));
}

export function createDefaultDatabase(): CompanionDatabase {
  return {
    profile: {
      name: "Karthika",
      primaryGoal: "AI Engineer specialising in Agentic AI",
      secondaryGoal: "TCS NQT",
      dailyTargetMinutes: 120,
      aiDailyMinutes: 90,
      nqtDailyMinutes: 30,
      currentPhase: "January: Python Foundations",
      preferredLanguage: "english",
      motto: "Learn with purpose. Build with confidence. Become an AI Engineer.",
    },
    roadmap: {
      activeMonthId: "2027-01",
      activeWeekId: "2027-01-w1",
      monthStatuses: {},
      weekStatuses: {},
      topicCompleted: {},
    },
    skills: createDefaultSkills(),
    leetcodeProblems: [],
    tasks: [],
    studySessions: [],
    lessonProgress: {},
    agenticProgress: {},
    assessmentResults: [],
    projects: [
      {
        id: "proj-study-tracker",
        title: "Personal Study Tracker (Python CLI)",
        description:
          "January 29–31 mini-project: track daily Python & TCS NQT sessions, save records to JSON, and print weekly hour summaries.",
        difficulty: "Beginner",
        technologies: ["Python", "JSON", "OOP", "File I/O"],
        objectives: [
          "Practice menu loops, functions, validation, and exception handling",
          "Persist study logs across terminal restarts",
        ],
        milestones: [
          { id: "m-st-1", title: "Design menu loop & session dictionary schema", completed: false },
          { id: "m-st-2", title: "Add input validation with try/except", completed: false },
          { id: "m-st-3", title: "Save and load sessions from JSON file", completed: false },
          { id: "m-st-4", title: "Add weekly summary report & push to GitHub", completed: false },
        ],
        githubUrl: "",
        deploymentUrl: "",
        docsUrl: "",
        debuggingNotes: "",
        finalReview: "",
        status: "planned",
        createdAt: "2027-01-01T00:00:00.000Z",
      },
      {
        id: "proj-python-calc",
        title: "Python Modular Calculator",
        description: "Build a clean, tested calculator with history logging and safe zero-division handling.",
        difficulty: "Beginner",
        technologies: ["Python", "Functions", "Modules"],
        objectives: ["Separate math helpers into modules", "Handle invalid inputs gracefully"],
        milestones: [
          { id: "m-pc-1", title: "Write core arithmetic helper module", completed: false },
          { id: "m-pc-2", title: "Add operation history list", completed: false },
        ],
        githubUrl: "",
        deploymentUrl: "",
        docsUrl: "",
        debuggingNotes: "",
        finalReview: "",
        status: "planned",
        createdAt: "2027-01-01T00:00:00.000Z",
      },
      {
        id: "proj-ml-predict",
        title: "Machine Learning Prediction App",
        description: "Train a scikit-learn model on a clean dataset, evaluate with cross-validation, and serve predictions.",
        difficulty: "Intermediate",
        technologies: ["Python", "pandas", "scikit-learn", "FastAPI"],
        objectives: ["Prevent data leakage", "Compare baseline vs tuned model"],
        milestones: [
          { id: "m-ml-1", title: "Explore dataset and clean missing values", completed: false },
          { id: "m-ml-2", title: "Train baseline & measure cross-validation score", completed: false },
          { id: "m-ml-3", title: "Expose prediction endpoint", completed: false },
        ],
        githubUrl: "",
        deploymentUrl: "",
        docsUrl: "",
        debuggingNotes: "",
        finalReview: "",
        status: "planned",
        createdAt: "2027-01-01T00:00:00.000Z",
      },
      {
        id: "proj-rag-assistant",
        title: "RAG-Based AI Assistant",
        description: "Build a grounded question-answering assistant over your own study notes with citations.",
        difficulty: "Advanced",
        technologies: ["Python", "Embeddings", "Vector DB", "Next.js"],
        objectives: ["Chunk documents cleanly", "Cite retrieved sources honestly"],
        milestones: [
          { id: "m-rag-1", title: "Implement text chunking and embeddings pipeline", completed: false },
          { id: "m-rag-2", title: "Add retrieval + source citation prompt", completed: false },
          { id: "m-rag-3", title: "Create 15-question grounding evaluation suite", completed: false },
        ],
        githubUrl: "",
        deploymentUrl: "",
        docsUrl: "",
        debuggingNotes: "",
        finalReview: "",
        status: "planned",
        createdAt: "2027-01-01T00:00:00.000Z",
      },
    ],
    notes: [],
    conversations: [],
    monthlyReviews: [],
    nqtConfig: DEFAULT_NQT_CONFIG,
  };
}

export function getSystemStatus(): SystemStatus {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenai = Boolean(process.env.OPENAI_API_KEY);
  const hasAnthropic = Boolean(process.env.ANTHROPIC_API_KEY);

  const llmConfigured =
    (provider === "gemini" && hasGemini) ||
    (provider === "openai" && hasOpenai) ||
    (provider === "anthropic" && hasAnthropic) ||
    hasGemini ||
    hasOpenai ||
    hasAnthropic;

  const activeProvider =
    provider === "openai" && hasOpenai
      ? "openai"
      : provider === "anthropic" && hasAnthropic
        ? "anthropic"
        : hasGemini
          ? "gemini"
          : hasOpenai
            ? "openai"
            : hasAnthropic
              ? "anthropic"
              : provider;

  const defaultModel =
    activeProvider === "openai"
      ? "gpt-4o-mini"
      : activeProvider === "anthropic"
        ? "claude-3-5-sonnet-latest"
        : "gemini-3.5-flash-lite";

  const primaryModel =
    activeProvider === "gemini"
      ? process.env.GEMINI_MODEL || process.env.LLM_MODEL || defaultModel
      : process.env.LLM_MODEL || defaultModel;

  const fallbackModel =
    activeProvider === "gemini"
      ? process.env.GEMINI_FALLBACK_MODEL || "gemini-3.8-flash"
      : "";

  return {
    storageMode: supabaseConfigured ? "supabase" : "local-file",
    supabaseConfigured,
    llmConfigured,
    llmProvider: activeProvider,
    llmModel: primaryModel,
    llmFallbackModel: fallbackModel,
  };
}

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    const initial = createDefaultDatabase();
    await fs.writeFile(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
  }
}

export async function readDatabase(): Promise<CompanionDatabase> {
  await ensureDbFile();
  const raw = await fs.readFile(DB_FILE, "utf-8");
  const parsed = JSON.parse(raw) as Partial<CompanionDatabase>;
  const defaults = createDefaultDatabase();
  return {
    ...defaults,
    ...parsed,
    profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
    roadmap: {
      ...defaults.roadmap,
      ...(parsed.roadmap ?? {}),
      monthStatuses: parsed.roadmap?.monthStatuses ?? {},
      weekStatuses: parsed.roadmap?.weekStatuses ?? {},
      topicCompleted: {
        // Python topics already completed in the learner's January study sessions.
        "2027-01-w1:Variables and naming conventions": true,
        "2027-01-w1:Data types": true,
        "2027-01-w1:Input and output": true,
        "2027-01-w1:Type conversion": true,
        "2027-01-w1:Basic operators": true,
        "2027-01-w2:Conditional statements": true,
        "2027-01-w2:Comparison and logical operators": true,
        "2027-01-w2:For loops": true,
        "2027-01-w2:While loops": true,
        "2027-01-w2:Break and continue": true,
        "2027-01-w2:Nested loops": true,
        "2027-01-w3:Strings": true,
        "2027-01-w3:Lists": true,
        "2027-01-w3:Tuples": true,
        "2027-01-w3:Sets": true,
        "2027-01-w3:Dictionaries": true,
        "2027-01-w3:Collection operations": true,
        "2027-01-w4:List comprehensions": true,
        ...(parsed.roadmap?.topicCompleted ?? {}),
      },
    },
    nqtConfig: { ...defaults.nqtConfig, ...(parsed.nqtConfig ?? {}) },
    skills: (() => {
      const existing = Array.isArray(parsed.skills) ? parsed.skills : [];
      if (existing.length === 0) return defaults.skills;
      const byId = new Map(existing.map((s) => [s.id, s]));
      return defaults.skills.map((def) => byId.get(def.id) ?? def);
    })(),
    leetcodeProblems: Array.isArray(parsed.leetcodeProblems) ? parsed.leetcodeProblems : [],
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
    lessonProgress: parsed.lessonProgress ?? {},
    agenticProgress: parsed.agenticProgress ?? {},
    assessmentResults: Array.isArray(parsed.assessmentResults) ? parsed.assessmentResults : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
    monthlyReviews: Array.isArray(parsed.monthlyReviews) ? parsed.monthlyReviews : [],
  };
}

export async function writeDatabase(db: CompanionDatabase): Promise<void> {
  await ensureDbFile();
  // Keep a lightweight daily backup snapshot before overwriting
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
    const dayKey = new Date().toISOString().slice(0, 10);
    const backupPath = path.join(BACKUP_DIR, `companion-${dayKey}.json`);
    await fs.copyFile(DB_FILE, backupPath);
  } catch {
    // Non-fatal backup error should not block primary save
  }
  const tempPath = `${DB_FILE}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tempPath, DB_FILE);
}
