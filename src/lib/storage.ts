import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { CompanionDatabase, DailyTask, LearningNote, LeetCodeProblem, ProjectItem, SkillRecord, SystemStatus } from "@/types/companion";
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
  const evidenceBasedStartingLevels: Record<string, { proficiency: SkillRecord["proficiency"]; practicalNotes: string }> = {
    "skill-python": {
      proficiency: "practicing",
      practicalNotes: "Completed Python fundamentals, data types, operators, conditionals, loops, strings, lists, tuples, sets, dictionaries and comprehensions. Continuing with functions and deeper problem solving.",
    },
    "skill-math-stats": {
      proficiency: "learning",
      practicalNotes: "Currently building mathematics and aptitude foundations alongside TCS NQT preparation.",
    },
    "skill-ml": {
      proficiency: "learning",
      practicalNotes: "Completed hands-on ML projects including credit risk prediction and disease prediction; continue strengthening theory, evaluation and model selection.",
    },
    "skill-dl": {
      proficiency: "learning",
      practicalNotes: "Built CNN-based speech emotion recognition and EMNIST character recognition projects; continue studying architectures and model evaluation.",
    },
    "skill-genai": {
      proficiency: "learning",
      practicalNotes: "Built KuralAI, a multilingual AI learning assistant, and explored prompt engineering and LLM integration.",
    },
    "skill-agentic": {
      proficiency: "learning",
      practicalNotes: "Primary 2027 specialization goal. Currently exploring agentic AI; advance through tool use, workflows, memory and evaluation projects.",
    },
    "skill-apis": {
      proficiency: "practicing",
      practicalNotes: "Built a FastAPI backend for KuralAI and worked with API providers and application integration.",
    },
    "skill-sql": {
      proficiency: "learning",
      practicalNotes: "Database experience includes SQLite and Neon Postgres in KuralAI; continue practicing SQL queries and data modelling.",
    },
    "skill-git": {
      proficiency: "practicing",
      practicalNotes: "Maintains GitHub project repositories and has worked with commits, deployment fixes and project updates.",
    },
    "skill-deploy": {
      proficiency: "practicing",
      practicalNotes: "Deployed projects using Vercel and Render and worked through backend deployment configuration and testing.",
    },
  };
  return items.map((s) => ({
    ...s,
    ...evidenceBasedStartingLevels[s.id],
    assessmentScores: [],
    revisionDates: [],
    updatedAt: now,
  }));
}

const HISTORY_DATE = "2027-01-02T00:00:00.000Z";

const KNOWN_LEETCODE: LeetCodeProblem[] = ([
  [1,"Two Sum","Easy","Arrays & Hashing"],
  [4,"Median of Two Sorted Arrays","Hard","Binary Search"],
  [53,"Maximum Subarray","Medium","Kadane's Algorithm"],
  [121,"Best Time to Buy and Sell Stock","Easy","Arrays"],
  [125,"Valid Palindrome","Easy","Two Pointers"],
  [217,"Contains Duplicate","Easy","Arrays & Hashing"],
  [238,"Product of Array Except Self","Medium","Arrays & Prefix Sum"],
  [347,"Top K Frequent Elements","Medium","Heap & Hashing"],
  [15,"3Sum","Medium","Two Pointers"],
  [128,"Longest Consecutive Sequence","Medium","Arrays & Hashing"],
  [46,"Permutations","Medium","Backtracking"],
  [322,"Coin Change","Medium","Dynamic Programming"],
  [70,"Climbing Stairs","Easy","Dynamic Programming"],
  [198,"House Robber","Medium","Dynamic Programming"],
  [704,"Binary Search","Easy","Binary Search"],
  [150,"Evaluate Reverse Polish Notation","Medium","Stack"],
  [207,"Course Schedule","Medium","Graph & Topological Sort"],
  [417,"Pacific Atlantic Water Flow","Medium","Graph / DFS"],
  [560,"Subarray Sum Equals K","Medium","Prefix Sum"],
  [739,"Daily Temperatures","Medium","Monotonic Stack"],
  [695,"Max Area of Island","Medium","Graph / DFS"],
  [994,"Rotting Oranges","Medium","BFS"],
  [200,"Number of Islands","Medium","Graph / DFS"],
  [547,"Number of Provinces","Medium","Graph / DFS"],
  [841,"Keys and Rooms","Medium","Graph / DFS"],
  [2385,"Amount of Time for Binary Tree to Be Infected","Medium","Tree / BFS"],
  [1658,"Minimum Operations to Reduce X to Zero","Medium","Sliding Window"],
  [1004,"Max Consecutive Ones III","Medium","Sliding Window"],
  [713,"Subarray Product Less Than K","Medium","Sliding Window"],
  [239,"Sliding Window Maximum","Hard","Sliding Window / Deque"],
  [209,"Minimum Size Subarray Sum","Medium","Sliding Window"],
  [438,"Find All Anagrams in a String","Medium","Sliding Window"],
  [567,"Permutation in String","Medium","Sliding Window"],
  [54,"Spiral Matrix","Medium","Matrix"],
  [48,"Rotate Image","Medium","Matrix"],
  [73,"Set Matrix Zeroes","Medium","Matrix"],
  [74,"Search a 2D Matrix","Medium","Binary Search / Matrix"],
  [36,"Valid Sudoku","Medium","Hashing / Matrix"],
  [102,"Binary Tree Level Order Traversal","Medium","Tree / BFS"],
  [62,"Unique Paths","Medium","Dynamic Programming"],
  [215,"Kth Largest Element in an Array","Medium","Heap / Quickselect"],
  [49,"Group Anagrams","Medium","Arrays & Hashing"],
  [11,"Container With Most Water","Medium","Two Pointers"],
  [300,"Longest Increasing Subsequence","Medium","Dynamic Programming"],
  [199,"Binary Tree Right Side View","Medium","Tree / BFS"],
  [155,"Min Stack","Medium","Stack"],
  [153,"Find Minimum in Rotated Sorted Array","Medium","Binary Search"],
  [34,"Find First and Last Position of Element in Sorted Array","Medium","Binary Search"],
  [283,"Move Zeroes","Easy","Two Pointers"],
 ] as [number, string, "Easy" | "Medium" | "Hard", string][]).map(([number,title,difficulty,topic]) => ({
  id: `history-lc-${number}`, number, title, difficulty, topic,
  attempts: 1, accepted: true, solutionApproach: "Previously solved and tracked from the learner's study history.",
  revisionDates: [], solvedDate: null, createdAt: HISTORY_DATE, updatedAt: HISTORY_DATE,
}));

const ATTEMPTED_LEETCODE: LeetCodeProblem[] = ([
  [2,"Add Two Numbers","Medium","Linked List","Wrong Answer attempt recorded; not marked accepted."],
  [141,"Linked List Cycle","Easy","Linked List","Initial TLE/debugging attempt recorded; accepted status not confirmed."],
  [424,"Longest Repeating Character Replacement","Medium","Sliding Window","Started; completion not confirmed."],
 ] as [number, string, "Easy" | "Medium" | "Hard", string, string][]).map(([number,title,difficulty,topic,note]) => ({
  id: `history-lc-${number}`, number, title, difficulty, topic,
  attempts: 1, accepted: false, solutionApproach: note,
  revisionDates: [], solvedDate: null, createdAt: HISTORY_DATE, updatedAt: HISTORY_DATE,
}));

const COMPLETED_PROJECTS: ProjectItem[] = [
  {
    id: "history-project-kuralai", title: "KuralAI – Voice-First Multilingual Learning Assistant",
    description: "A voice-first AI tutor and translator for Indian students, supporting English, Tamil and Tanglish across learning topics. Includes a FastAPI backend, provider fallback/demo mode and deployed web app.",
    difficulty: "Advanced", technologies: ["Python","FastAPI","AI/LLM APIs","SQLite","Neon Postgres","Vercel","Render"],
    objectives: ["Build an accessible multilingual AI tutor","Support tutoring and translation workflows","Deploy the application and publish the Agensi tutor skill"],
    milestones: [{id:"kural-m1",title:"Build and test FastAPI tutor backend",completed:true},{id:"kural-m2",title:"Deploy KuralAI web application",completed:true},{id:"kural-m3",title:"Publish KuralAI tutor skill on Agensi",completed:true}],
    githubUrl:"https://github.com/Karthikaraja-ai/KuralAI", deploymentUrl:"https://kural-ai-eta.vercel.app/",
    docsUrl:"https://www.agensi.io/skills/kuralai-multilingual-interactive-ai-tutor",
    debuggingNotes:"Test suite previously passed 13/13; provider fallback and deployment fixes completed.",
    finalReview:"Published project and standalone tutor skill.", status:"completed", createdAt:HISTORY_DATE
  },
  {
    id:"history-project-credit-risk", title:"Credit Risk Prediction – CodeAlpha Internship",
    description:"Machine learning credit-risk classification project. Recorded evaluation: accuracy 0.721 and ROC-AUC 0.7921.",
    difficulty:"Intermediate", technologies:["Python","Machine Learning","Classification","Model Evaluation"],
    objectives:["Build a credit-risk classifier","Evaluate predictive performance"],
    milestones:[{id:"cr-m1",title:"Train and evaluate credit-risk model",completed:true}],
    githubUrl:"",deploymentUrl:"",docsUrl:"",debuggingNotes:"Recorded accuracy 0.721; ROC-AUC 0.7921.",
    finalReview:"Completed as part of CodeAlpha ML internship.",status:"completed",createdAt:HISTORY_DATE
  },
  {
    id:"history-project-speech-emotion",title:"Speech Emotion Recognition – CodeAlpha Internship",
    description:"Speech emotion recognition project using a CNN. Recorded accuracy: 57.64%.",
    difficulty:"Intermediate",technologies:["Python","CNN","Deep Learning","Audio Processing"],
    objectives:["Train a CNN for speech emotion recognition","Evaluate classification performance"],
    milestones:[{id:"ser-m1",title:"Train and evaluate CNN model",completed:true}],
    githubUrl:"",deploymentUrl:"",docsUrl:"",debuggingNotes:"Recorded model accuracy 57.64%.",
    finalReview:"Completed as part of CodeAlpha ML internship.",status:"completed",createdAt:HISTORY_DATE
  },
  {
    id:"history-project-disease",title:"Disease Prediction – CodeAlpha Internship",
    description:"Disease prediction classification project using XGBoost.",
    difficulty:"Intermediate",technologies:["Python","XGBoost","Machine Learning","Classification"],
    objectives:["Build a disease prediction model","Evaluate model performance"],
    milestones:[{id:"dp-m1",title:"Train and evaluate XGBoost model",completed:true}],
    githubUrl:"",deploymentUrl:"",docsUrl:"",debuggingNotes:"Recorded evaluation metric 0.282; exact metric label not retained.",
    finalReview:"Completed as part of CodeAlpha ML internship.",status:"completed",createdAt:HISTORY_DATE
  },
  {
    id:"history-project-emnist",title:"EMNIST Character Recognition – CodeAlpha Internship",
    description:"Character recognition project using the EMNIST dataset. Recorded validation score: 0.8760.",
    difficulty:"Intermediate",technologies:["Python","Deep Learning","Computer Vision","EMNIST"],
    objectives:["Train a character recognition model","Evaluate validation performance"],
    milestones:[{id:"em-m1",title:"Train and validate EMNIST model",completed:true}],
    githubUrl:"",deploymentUrl:"",docsUrl:"",debuggingNotes:"Recorded validation score 0.8760.",
    finalReview:"Completed as part of CodeAlpha ML internship.",status:"completed",createdAt:HISTORY_DATE
  },
  {
    id:"history-project-cinema-planner",title:"Cinema Planner 2027 – Digital Planner",
    description:"A multi-user digital 2027 planner inspired by a shared planner PDF, with a cinema-style page-turning experience, daily to-do lists and account-isolated saved progress.",
    difficulty:"Intermediate",technologies:["Next.js","React","TypeScript","Vercel"],
    objectives:["Create a digital alternative to a physical yearly planner","Support separate user accounts and persistent daily planning"],
    milestones:[{id:"cp-m1",title:"Build cinema-inspired planner experience",completed:true},{id:"cp-m2",title:"Add daily to-do list and account-isolated saving",completed:true},{id:"cp-m3",title:"Deploy planner",completed:true}],
    githubUrl:"",deploymentUrl:"https://cinema-planner-2027.vercel.app/",docsUrl:"",
    debuggingNotes:"Preserve the existing planner design and multi-user saved data.",
    finalReview:"Deployed digital planner.",status:"completed",createdAt:HISTORY_DATE
  }
];

const HISTORY_TASKS: DailyTask[] = [
  {id:"history-task-python",title:"Continue Python foundations: complete dictionary final assessment",category:"Python",priority:"high",dueDate:"2027-01-02",durationMinutes:60,notes:"Dictionary final assessment is still pending; continue with functions after evaluation.",completed:false,createdAt:HISTORY_DATE},
  {id:"history-task-leetcode",title:"Solve 5 new unique LeetCode problems and record accepted status",category:"Coding Practice",priority:"high",dueDate:"2027-01-02",durationMinutes:60,notes:"Do not repeat problems already attempted or solved; update attempts and solution notes.",completed:false,createdAt:HISTORY_DATE},
  {id:"history-task-nqt",title:"Continue TCS NQT aptitude practice from Number System",category:"TCS NQT",priority:"medium",dueDate:"2027-01-02",durationMinutes:30,notes:"Continue with factors and multiples and review mistakes.",completed:false,createdAt:HISTORY_DATE},
];

const HISTORY_NOTES: LearningNote[] = [{
  id:"history-learning-journey-2027-01-02",title:"Learning progress carried into 2027",
  subject:"Learning Journey",content:"Python: completed fundamentals, strings, lists, tuples, sets, dictionaries and list comprehensions; dictionary final assessment remains pending. LeetCode: imported previously confirmed accepted problems and separate attempted/in-progress entries; accepted count is based on unique problem numbers. TCS NQT: started Number System mini-tests and Factors & Multiples practice. Projects: KuralAI, four CodeAlpha ML internship projects, and Cinema Planner 2027 recorded as completed. Current 2027 focus: build a strong Python foundation for specialised Agentic AI engineering, with TCS NQT as a parallel goal.",
  codeSnippet:"",difficult:false,needsRevision:false,nextRevisionDate:null,revisionCount:0,createdAt:HISTORY_DATE,updatedAt:HISTORY_DATE
}];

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
    leetcodeProblems: [...KNOWN_LEETCODE, ...ATTEMPTED_LEETCODE],
    tasks: HISTORY_TASKS,
    studySessions: [],
    lessonProgress: {},
    agenticProgress: {},
    assessmentResults: [],
    projects: [...COMPLETED_PROJECTS,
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
    notes: HISTORY_NOTES,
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
        "2027-01-w1:Python introduction and installation": true,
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
      return defaults.skills.map((def) => {
        const saved = byId.get(def.id);
        if (!saved) return def;
        // Upgrade only untouched original defaults. Preserve any skill the user has edited.
        if (
          saved.proficiency === "not_started" &&
          saved.updatedAt === "2027-01-01T00:00:00.000Z" &&
          !saved.practicalNotes?.trim()
        ) {
          return { ...saved, proficiency: def.proficiency, practicalNotes: def.practicalNotes };
        }
        return saved;
      });
    })(),
    leetcodeProblems: [...(Array.isArray(parsed.leetcodeProblems) ? parsed.leetcodeProblems : []), ...defaults.leetcodeProblems.filter((seed) => !(parsed.leetcodeProblems ?? []).some((item) => item.number === seed.number))],
    tasks: [...(Array.isArray(parsed.tasks) ? parsed.tasks : []), ...defaults.tasks.filter((seed) => !(parsed.tasks ?? []).some((item) => item.id === seed.id))],
    studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
    lessonProgress: parsed.lessonProgress ?? {},
    agenticProgress: parsed.agenticProgress ?? {},
    assessmentResults: Array.isArray(parsed.assessmentResults) ? parsed.assessmentResults : [],
    projects: [...(Array.isArray(parsed.projects) ? parsed.projects : []), ...defaults.projects.filter((seed) => !(parsed.projects ?? []).some((item) => item.id === seed.id))],
    notes: [...(Array.isArray(parsed.notes) ? parsed.notes : []), ...defaults.notes.filter((seed) => !(parsed.notes ?? []).some((item) => item.id === seed.id))],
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
