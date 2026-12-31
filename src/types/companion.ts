export type TaskCategory =
  | "Python"
  | "AI/ML Learning"
  | "Agentic AI"
  | "TCS NQT"
  | "Coding Practice"
  | "Projects"
  | "Revision"
  | "Personal Growth";

export type TaskPriority = "low" | "medium" | "high";

export interface DailyTask {
  id: string;
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  durationMinutes: number;
  notes: string;
  completed: boolean;
  roadmapRef?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  track: "AI Career" | "TCS NQT" | "Projects" | "Revision";
  topic: string;
  minutes: number;
  createdAt: string;
}

export interface LessonProgress {
  lessonId: string;
  subjectSlug: string;
  completed: boolean;
  knowledgeCheckScore: number | null;
  assessmentScore: number | null;
  completedAt: string | null;
  needsRevision: boolean;
}

export interface AssessmentResult {
  id: string;
  scope: "lesson" | "nqt" | "agentic";
  refId: string;
  title: string;
  score: number;
  total: number;
  accuracy: number;
  durationSeconds: number;
  weakTopics: string[];
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  technologies: string[];
  objectives: string[];
  milestones: ProjectMilestone[];
  githubUrl: string;
  deploymentUrl: string;
  docsUrl: string;
  debuggingNotes: string;
  finalReview: string;
  status: "planned" | "in_progress" | "completed";
  createdAt: string;
}

export interface LearningNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  codeSnippet: string;
  difficult: boolean;
  needsRevision: boolean;
  nextRevisionDate: string | null;
  revisionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface MentorConversation {
  id: string;
  title: string;
  subject: string;
  languageMode: "english" | "tamil-english";
  messages: MentorMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyReview {
  id: string;
  month: string; // e.g. "2027-01"
  learned: string;
  completed: string;
  wentWell: string;
  weakAreas: string;
  revisionTopics: string;
  nextMonthPlan: string;
  updatedAt: string;
}

export interface AgenticModuleProgress {
  moduleId: string;
  completed: boolean;
  notes: string;
  quizScore: number | null;
  updatedAt: string;
}

export interface NqtSectionConfig {
  name: string;
  questions: number;
  durationMinutes: number;
  part: "Foundation" | "Advanced";
}

export interface NqtConfig {
  examName: string;
  lastUpdated: string;
  notes: string;
  sections: NqtSectionConfig[];
}

export interface CompanionProfile {
  name: string;
  primaryGoal: string;
  secondaryGoal: string;
  dailyTargetMinutes: number;
  aiDailyMinutes: number;
  nqtDailyMinutes: number;
  currentPhase: string;
  preferredLanguage: "english" | "tamil-english";
  motto: string;
}

export type RoadmapStatus = "not_started" | "in_progress" | "completed" | "needs_revision";

export interface RoadmapWeekPlan {
  id: string; // e.g. "2027-01-w1"
  weekNumber: 1 | 2 | 3 | 4;
  title: string;
  topics: string[];
  practicalExercise: string;
  codingPractice: string;
  linkedSubjectSlug: string;
}

export interface RoadmapMonthPlan {
  id: string; // e.g. "2027-01"
  monthNumber: number; // 1..12
  monthName: string;
  shortName: string;
  title: string;
  objective: string;
  color: "sky" | "mint" | "yellow" | "pink" | "coral";
  linkedSubjectSlug: string;
  weeks: RoadmapWeekPlan[];
  finalMilestone: string;
  assessment: string;
  revisionGoals: string[];
  expectedOutcome: string;
  nqtPhaseId: string;
}

export interface NqtBimonthlyPhase {
  id: string;
  label: string;
  months: number[];
  color: "sky" | "mint" | "yellow" | "pink" | "coral";
  focus: string[];
}

export interface RoadmapState {
  activeMonthId: string;
  activeWeekId: string;
  monthStatuses: Record<string, RoadmapStatus>;
  weekStatuses: Record<string, RoadmapStatus>;
  topicCompleted: Record<string, boolean>;
}

export type SkillProficiency =
  | "not_started"
  | "learning"
  | "practicing"
  | "proficient"
  | "demonstrated";

export interface SkillRecord {
  id: string;
  name: string;
  group: "Core AI" | "Engineering";
  proficiency: SkillProficiency;
  assessmentScores: number[];
  practicalNotes: string;
  revisionDates: string[];
  updatedAt: string;
}

export interface LeetCodeProblem {
  id: string;
  number: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  attempts: number;
  accepted: boolean;
  solutionApproach: string;
  revisionDates: string[];
  solvedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CompanionDatabase {
  profile: CompanionProfile;
  roadmap: RoadmapState;
  skills: SkillRecord[];
  leetcodeProblems: LeetCodeProblem[];
  tasks: DailyTask[];
  studySessions: StudySession[];
  lessonProgress: Record<string, LessonProgress>;
  agenticProgress: Record<string, AgenticModuleProgress>;
  assessmentResults: AssessmentResult[];
  projects: ProjectItem[];
  notes: LearningNote[];
  conversations: MentorConversation[];
  monthlyReviews: MonthlyReview[];
  nqtConfig: NqtConfig;
}

export interface SystemStatus {
  storageMode: "supabase" | "local-file";
  supabaseConfigured: boolean;
  llmConfigured: boolean;
  llmProvider: string;
  llmModel: string;
  llmFallbackModel: string;
}

/* Curriculum Types */
export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface LessonContent {
  id: string;
  subjectSlug: string;
  moduleTitle: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  weekLabel?: string;
  objectives: string[];
  introduction: string;
  detailedTheory: string[];
  simpleExplanation: string;
  realWorldExamples: string[];
  terminology: { term: string; meaning: string }[];
  visualFlow: string[];
  codeExample: { language: string; title: string; code: string };
  lineByLine: { line: string; explanation: string }[];
  practiceExercises: string[];
  knowledgeCheck: McqQuestion;
  finalAssessment: McqQuestion[];
}

export interface SubjectItem {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  phase: string;
  color: "sky" | "mint" | "yellow" | "pink" | "coral";
  estimatedWeeks: number;
  modules: string[];
}

export interface AgenticModule {
  id: string;
  number: number;
  title: string;
  summary: string;
  theory: string;
  architecturePoints: string[];
  codeSnippet: string;
  exercise: string;
  miniProject: string;
  realWorldUse: string;
  color: "sky" | "mint" | "yellow" | "pink" | "coral";
  quiz: McqQuestion;
}
