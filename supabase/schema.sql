-- ============================================================
-- 2027 AI Career Companion - Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor when enabling cloud storage.
-- Every user-owned table enforces Row Level Security (RLS).
-- ============================================================

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Learner',
  primary_goal text not null default 'AI Engineer specialising in Agentic AI',
  secondary_goal text not null default 'TCS NQT',
  daily_target_minutes integer not null default 120,
  ai_daily_minutes integer not null default 90,
  nqt_daily_minutes integer not null default 30,
  current_phase text not null default 'Jan - Feb: Python Foundations',
  preferred_language text not null default 'english' check (preferred_language in ('english', 'tamil-english')),
  motto text not null default 'Learn with purpose. Build with confidence. Become an AI Engineer.',
  updated_at timestamptz not null default now()
);

create table if not exists public.career_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  track text not null,
  target_month text,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  priority text not null check (priority in ('low', 'medium', 'high')),
  due_date date not null,
  duration_minutes integer not null default 30,
  notes text not null default '',
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null,
  track text not null,
  topic text not null,
  minutes integer not null check (minutes > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  subject_slug text not null,
  completed boolean not null default false,
  knowledge_check_score integer,
  assessment_score integer,
  needs_revision boolean not null default false,
  completed_at timestamptz,
  unique (user_id, lesson_id)
);

create table if not exists public.agentic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  completed boolean not null default false,
  notes text not null default '',
  quiz_score integer,
  updated_at timestamptz not null default now(),
  unique (user_id, module_id)
);

create table if not exists public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null check (scope in ('lesson', 'nqt', 'agentic')),
  ref_id text not null,
  title text not null,
  score integer not null,
  total integer not null,
  accuracy numeric(5,2) not null,
  duration_seconds integer not null default 0,
  weak_topics text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  technologies text[] not null default '{}',
  objectives text[] not null default '{}',
  github_url text not null default '',
  deployment_url text not null default '',
  docs_url text not null default '',
  debugging_notes text not null default '',
  final_review text not null default '',
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists public.learning_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  content text not null default '',
  code_snippet text not null default '',
  difficult boolean not null default false,
  needs_revision boolean not null default false,
  next_revision_date date,
  revision_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  language_mode text not null default 'english',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null,
  learned text not null default '',
  completed text not null default '',
  went_well text not null default '',
  weak_areas text not null default '',
  revision_topics text not null default '',
  next_month_plan text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, month)
);

-- Enable Row Level Security on every table
alter table public.profiles enable row level security;
alter table public.career_goals enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.study_sessions enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.agentic_progress enable row level security;
alter table public.assessment_results enable row level security;
alter table public.projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.learning_notes enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.monthly_reviews enable row level security;

-- Owner-only policies
create policy "profiles_own" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "career_goals_own" on public.career_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_tasks_own" on public.daily_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_sessions_own" on public.study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lesson_progress_own" on public.lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "agentic_progress_own" on public.agentic_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "assessment_results_own" on public.assessment_results for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "projects_own" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project_milestones_own" on public.project_milestones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "learning_notes_own" on public.learning_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai_conversations_own" on public.ai_conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai_messages_own" on public.ai_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "monthly_reviews_own" on public.monthly_reviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.roadmap_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active_month_id text not null default '2027-01',
  active_week_id text not null default '2027-01-w1',
  month_statuses jsonb not null default '{}'::jsonb,
  week_statuses jsonb not null default '{}'::jsonb,
  topic_completed jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.roadmap_state enable row level security;
create policy "roadmap_state_own" on public.roadmap_state for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_key text not null,
  name text not null,
  skill_group text not null check (skill_group in ('Core AI', 'Engineering')),
  proficiency text not null default 'not_started' check (proficiency in ('not_started', 'learning', 'practicing', 'proficient', 'demonstrated')),
  assessment_scores numeric[] not null default '{}',
  practical_notes text not null default '',
  revision_dates date[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (user_id, skill_key)
);

create table if not exists public.leetcode_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_number integer not null,
  title text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  topic text not null,
  attempts integer not null default 1,
  accepted boolean not null default false,
  solution_approach text not null default '',
  revision_dates date[] not null default '{}',
  solved_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skills enable row level security;
alter table public.leetcode_problems enable row level security;
create policy "skills_own" on public.skills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "leetcode_own" on public.leetcode_problems for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Performance indexes
create index if not exists idx_daily_tasks_user_date on public.daily_tasks (user_id, due_date);
create index if not exists idx_study_sessions_user_date on public.study_sessions (user_id, study_date);
create index if not exists idx_notes_user_subject on public.learning_notes (user_id, subject);
create index if not exists idx_assessment_user_scope on public.assessment_results (user_id, scope);
create index if not exists idx_ai_messages_conv on public.ai_messages (conversation_id, created_at);
