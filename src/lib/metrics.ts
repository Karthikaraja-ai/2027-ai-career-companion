import { ANNUAL_2027_ROADMAP } from "@/lib/annual-roadmap";
import type { CompanionDatabase, SkillProficiency } from "@/types/companion";

export const PROFICIENCY_SCORE: Record<SkillProficiency, number> = {
  not_started: 0,
  learning: 25,
  practicing: 50,
  proficient: 80,
  demonstrated: 100,
};

export interface OverallCareerMetrics {
  totalStudyMinutes: number;
  totalStudyHours: number;
  loggedStudyHours: number;
  estimatedRoadmapHours: number;
  estimatedLeetCodeHours: number;
  activeDaysCount: number;
  consistencyPct: number;
  currentStreak: number;
  uniqueLeetCodeSolved: number;
  leetcodeByDifficulty: { Easy: number; Medium: number; Hard: number };
  projectsCompleted: number;
  projectsInProgress: number;
  projectsTotal: number;
  projectsWithEvidence: number;
  roadmapTopicsDone: number;
  roadmapTopicsTotal: number;
  roadmapPct: number;
  skillAvgPct: number;
  skillsDemonstrated: number;
  assessmentAvgPct: number;
  assessmentCount: number;
  nqtAvgPct: number;
  nqtAttemptsCount: number;
  nqtReadinessPct: number;
  aiReadinessPct: number;
  overallCareerPct: number;
  domainProgress: {
    label: string;
    pct: number;
  }[];
  monthlySeries: {
    month: string;
    monthId: string;
    studyHours: number;
    topicsDone: number;
    tasksDone: number;
    leetcodeSolved: number;
  }[];
}

export function computeUniqueLeetCodeStats(db: CompanionDatabase) {
  const uniqueSolved = new Map<number, "Easy" | "Medium" | "Hard">();
  for (const p of db.leetcodeProblems) {
    if (p.accepted && !uniqueSolved.has(p.number)) {
      uniqueSolved.set(p.number, p.difficulty);
    }
  }
  const byDiff = { Easy: 0, Medium: 0, Hard: 0 };
  for (const d of uniqueSolved.values()) {
    byDiff[d]++;
  }
  return { uniqueCount: uniqueSolved.size, byDiff };
}

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const unique = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 366; i++) {
    const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(cursor.getDate()).padStart(2, "0")}`;
    if (unique.has(iso)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeOverallCareerMetrics(db: CompanionDatabase): OverallCareerMetrics {
  // Estimate learning time from verified completed work when older sessions were not
  // explicitly logged. These are planning estimates, not stopwatch-recorded hours.
  const loggedStudyMinutes = db.studySessions.reduce((acc, s) => acc + s.minutes, 0);
  const completedRoadmapTopics = Object.entries(db.roadmap.topicCompleted)
    .filter(([, done]) => done).length;
  const uniqueAcceptedProblems = computeUniqueLeetCodeStats(db).uniqueCount;
  const estimatedRoadmapMinutes = completedRoadmapTopics * 30;
  const estimatedLeetCodeMinutes = uniqueAcceptedProblems * 45;
  const estimatedStudyMinutes = estimatedRoadmapMinutes + estimatedLeetCodeMinutes;
  const totalStudyMinutes = loggedStudyMinutes + estimatedStudyMinutes;
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10;

  const activeDateSet = new Set<string>();
  for (const s of db.studySessions) activeDateSet.add(s.date);
  for (const t of db.tasks) if (t.completed) activeDateSet.add(t.dueDate);
  for (const p of db.leetcodeProblems) if (p.solvedDate) activeDateSet.add(p.solvedDate);

  const activeDaysCount = activeDateSet.size;
  const consistencyPct = Math.min(100, Math.round((activeDaysCount / 365) * 100));
  const currentStreak = computeStreak(Array.from(activeDateSet));

  const lc = computeUniqueLeetCodeStats(db);

  const projectsTotal = db.projects.length;
  const projectsCompleted = db.projects.filter((p) => p.status === "completed").length;
  const projectsInProgress = db.projects.filter((p) => p.status === "in_progress").length;
  const projectsWithEvidence = db.projects.filter(
    (p) =>
      p.status === "completed" &&
      (p.githubUrl.trim().length > 0 || p.deploymentUrl.trim().length > 0)
  ).length;

  const allTopicKeys = ANNUAL_2027_ROADMAP.flatMap((m) =>
    m.weeks.flatMap((w) => w.topics.map((t) => `${w.id}:${t}`))
  );
  const roadmapTopicsDone = allTopicKeys.filter((k) => db.roadmap.topicCompleted[k]).length;
  const roadmapTopicsTotal = allTopicKeys.length;
  const roadmapPct =
    roadmapTopicsTotal > 0 ? Math.round((roadmapTopicsDone / roadmapTopicsTotal) * 100) : 0;

  const skillScores = db.skills.map((s) => PROFICIENCY_SCORE[s.proficiency]);
  const skillAvgPct =
    skillScores.length > 0
      ? Math.round(skillScores.reduce((a, b) => a + b, 0) / skillScores.length)
      : 0;
  const skillsDemonstrated = db.skills.filter(
    (s) => s.proficiency === "proficient" || s.proficiency === "demonstrated"
  ).length;

  const assessmentCount = db.assessmentResults.length;
  const assessmentAvgPct =
    assessmentCount > 0
      ? Math.round(
          db.assessmentResults.reduce((acc, r) => acc + r.accuracy, 0) / assessmentCount
        )
      : 0;

  const nqtAttempts = db.assessmentResults.filter((r) => r.scope === "nqt");
  const nqtAttemptsCount = nqtAttempts.length;
  const nqtAvgPct =
    nqtAttemptsCount > 0
      ? Math.round(nqtAttempts.reduce((acc, r) => acc + r.accuracy, 0) / nqtAttemptsCount)
      : 0;
  // NQT readiness blends accuracy (70%) + practice volume up to 10 attempts (30%)
  const nqtVolumeFactor = Math.min(100, nqtAttemptsCount * 10);
  const nqtReadinessPct =
    nqtAttemptsCount > 0 ? Math.round(nqtAvgPct * 0.7 + nqtVolumeFactor * 0.3) : 0;

  // Honest AI Engineer readiness:
  // 35% demonstrated/proficient skills, 25% verified assessments, 25% projects with real evidence, 15% roadmap
  // Never claims readiness from completed lessons alone.
  const projectEvidencePct =
    projectsTotal > 0 ? Math.round((projectsWithEvidence / Math.max(4, projectsTotal)) * 100) : 0;
  const aiReadinessPct = Math.round(
    skillAvgPct * 0.35 +
      assessmentAvgPct * 0.25 +
      Math.min(100, projectEvidencePct) * 0.25 +
      roadmapPct * 0.15
  );

  const overallCareerPct = Math.round(aiReadinessPct * 0.75 + nqtReadinessPct * 0.25);

  // Domain progress sourced straight from the single Skill Tracker + matching roadmap
  const findSkill = (id: string) =>
    PROFICIENCY_SCORE[db.skills.find((s) => s.id === id)?.proficiency ?? "not_started"];

  const domainProgress = [
    { label: "Python", pct: findSkill("skill-python") },
    { label: "Math & Stats", pct: findSkill("skill-math-stats") },
    { label: "Machine Learning", pct: findSkill("skill-ml") },
    { label: "Deep Learning", pct: findSkill("skill-dl") },
    { label: "Generative AI", pct: findSkill("skill-genai") },
    { label: "Agentic AI", pct: findSkill("skill-agentic") },
  ];

  // Monthly comparison series across all 12 months of 2027
  const monthlySeries = ANNUAL_2027_ROADMAP.map((m) => {
    const prefix = m.id; // e.g. "2027-01"
    const loggedMins = db.studySessions
      .filter((s) => s.date.startsWith(prefix))
      .reduce((a, s) => a + s.minutes, 0);
    const monthTopicKeys = m.weeks.flatMap((w) =>
      w.topics.map((t) => `${w.id}:${t}`)
    );
    const estimatedTopicMins = monthTopicKeys.filter((k) => db.roadmap.topicCompleted[k]).length * 30;
    const estimatedLeetCodeMins = db.leetcodeProblems
      .filter((p) => p.accepted && (p.solvedDate ?? p.createdAt).startsWith(prefix))
      .reduce((seen, p) => {
        if (seen.ids.has(p.number)) return seen;
        seen.ids.add(p.number);
        seen.minutes += 45;
        return seen;
      }, { ids: new Set<number>(), minutes: 0 }).minutes;
    const mins = loggedMins + estimatedTopicMins + estimatedLeetCodeMins;
    const topicsDone = m.weeks
      .flatMap((w) => w.topics.map((t) => `${w.id}:${t}`))
      .filter((k) => db.roadmap.topicCompleted[k]).length;
    const tasksDone = db.tasks.filter((t) => t.completed && t.dueDate.startsWith(prefix)).length;
    const leetcodeSolved = new Set(
      db.leetcodeProblems
        .filter((p) => p.accepted && p.solvedDate?.startsWith(prefix))
        .map((p) => p.number)
    ).size;

    return {
      month: m.shortName,
      monthId: m.id,
      studyHours: Math.round((mins / 60) * 10) / 10,
      topicsDone,
      tasksDone,
      leetcodeSolved,
    };
  });

  return {
    totalStudyMinutes,
    totalStudyHours,
    loggedStudyHours: Math.round((loggedStudyMinutes / 60) * 10) / 10,
    estimatedRoadmapHours: Math.round((estimatedRoadmapMinutes / 60) * 10) / 10,
    estimatedLeetCodeHours: Math.round((estimatedLeetCodeMinutes / 60) * 10) / 10,
    activeDaysCount,
    consistencyPct,
    currentStreak,
    uniqueLeetCodeSolved: lc.uniqueCount,
    leetcodeByDifficulty: lc.byDiff,
    projectsCompleted,
    projectsInProgress,
    projectsTotal,
    projectsWithEvidence,
    roadmapTopicsDone,
    roadmapTopicsTotal,
    roadmapPct,
    skillAvgPct,
    skillsDemonstrated,
    assessmentAvgPct,
    assessmentCount,
    nqtAvgPct,
    nqtAttemptsCount,
    nqtReadinessPct,
    aiReadinessPct,
    overallCareerPct,
    domainProgress,
    monthlySeries,
  };
}
