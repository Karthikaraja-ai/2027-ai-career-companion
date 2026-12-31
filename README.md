# 2027 AI Career Companion

Personal 2027 learning journal, AI Engineer & Agentic AI academy, TCS NQT preparation centre, and daily career tracker—styled after the **Cinema Planner 2027** scrapbook aesthetic.

> *Note: `Planner-2027.pdf` is kept untouched in the root strictly as a visual reference.*

## Key Sections

- **Home Dashboard** — Real-time mission card, daily 2-hour target (90m AI + 30m TCS NQT), quick session logger, today's checklist, streak tracker, upcoming lessons, revision reminders, and earned achievements.
- **AI Learning Academy** — All 10 subjects (Python Programming through Deployment) with a gated 13-step structured lesson flow (objectives, theory, simple explanation, examples, terminology, visual flow, code, line-by-line, exercises, knowledge check, final assessment, completion).
- **Personal AI Mentor** — Genuine server-side LLM integration (Gemini / OpenAI / Anthropic) with conversation history, subject selection, English & Tamil/Tanglish mode toggle, and injected learner context. Never fabricates fake AI responses.
- **Agentic AI Specialization Lab** — 16 progressive modules with visual roadmap, theory, architecture points, code patterns, exercises, mini-projects, quick quizzes, and personal notes.
- **TCS NQT Preparation Centre** — Separate track with timed drills, weakness detection, topic syllabus, January 30-minute daily rotation, and configurable exam pattern.
- **Project Studio** — Beginner to Advanced project workspace with milestone checklists, GitHub/deployment links, debugging notes, final review, and custom project creation.
- **Daily Planner** — Full CRUD tasks with daily, weekly, and monthly calendar views and completion percentage.
- **2027 Roadmap** — Six two-month phases covering the entire year plus the January Python sprint.
- **Progress & Growth Centre** — 7-day study bar chart, weak topics log, honest totals, and monthly review journal.
- **Notes & Revision Centre** — Searchable notes with code snippets, difficult flags, and spaced revision reminders.
- **Settings & Setup** — Editable mission/daily split and live Supabase + LLM status overview.

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Persistence Modes

1. **Local Server File (Default out of the box)** — All changes persist on disk in `./data/companion-db.json` (gitignored) via Next.js API routes.
2. **Supabase PostgreSQL (Production)** — Run `supabase/schema.sql` in your Supabase SQL Editor (includes Row Level Security policies on every table) and populate `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.

## Activating the Personal AI Mentor

Set `LLM_PROVIDER` (`gemini`, `openai`, or `anthropic`) and the matching server-side key in `.env.local`:

- `GEMINI_API_KEY` (default model: `gemini-2.0-flash`)
- `OPENAI_API_KEY` (default model: `gpt-4o-mini`)
- `ANTHROPIC_API_KEY` (default model: `claude-3-5-sonnet-latest`)

Restart the dev server after updating `.env.local`. API keys are strictly read server-side inside `src/app/api/mentor/route.ts` and are never exposed to the browser.

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm run build
```
