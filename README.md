# Exam Arena AI

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Live](https://img.shields.io/badge/Live-exam--arena--ai.vercel.app-10B981?style=flat-square)

**Live demo:** [exam-arena-ai.vercel.app](https://exam-arena-ai.vercel.app)

Turn your notes into an exam arena. Upload PDFs, slides, or documents and Exam Arena AI builds study material, quizzes, spoken viva sessions, flashcards, and full mock exams around them. Progress earns XP, unlocks achievements, and can be played against friends.

## Features

- **AI Study Hub** — upload PDFs, PPTs, DOCX, and notes; get structured summaries, study materials, flashcards, MCQs, and long/short questions.
- **MCQ Arena** — timed multiple-choice rounds with instant scoring.
- **Viva Arena** — an AI examiner asks spoken questions, you answer by microphone, and you are scored on accuracy and confidence.
- **Exam Boss Mode** — boss-style challenge runs that test everything you have studied.
- **Multiplayer duels** — challenge friends to MCQ duels, viva battles, and rapid-fire rounds.
- **Mock exams** — assemble full-length papers from your uploaded subjects.
- **AI Companion** — a study coach that remembers progress and recommends what to review next.
- **Flashcards, leaderboard, achievements, notifications, and profile settings** to keep the loop going.
- **Subject and material management** with per-user data isolated through Supabase Row Level Security.

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling & UI | Tailwind CSS, Radix UI primitives, Framer Motion, Recharts |
| State & data | Zustand, TanStack Query, Supabase (`@supabase/ssr`, `@supabase/supabase-js`) |
| AI | Pollinations text, image, and audio models with fallbacks |
| Forms | React Hook Form + Zod |

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local`:

```env
# Public app config
NEXT_PUBLIC_APP_NAME=Exam Arena AI
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI provider (Pollinations)
POLLINATIONS_API_BASE=https://text.pollinations.ai
POLLINATIONS_API_KEY=your-key
POLLINATIONS_TEXT_MODEL=openai
POLLINATIONS_TEXT_FALLBACK_MODEL=openai-fast
POLLINATIONS_IMAGE_MODEL=flux
POLLINATIONS_AUDIO_MODEL=openai-audio
```

### 3. Set up the database

Apply the SQL files in `supabase/migrations/` in order through the Supabase SQL editor or CLI:

1. `001_initial_schema.sql` — tables for profiles, subjects, materials, questions, attempts, multiplayer rooms, and more
2. `002_rls_policies.sql` — row-level security policies
3. `003_fix_rank_column.sql` — leaderboard rank fix
4. `004_fix_rls_profiles.sql` — profile policy adjustment

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## App routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page and feature overview |
| `/dashboard` | Personal study overview |
| `/upload` | Upload notes and generate study material |
| `/study-hub` | Review generated material |
| `/arena` | MCQ Arena |
| `/viva` | Spoken Viva Arena |
| `/mock-exam` | Mock exam builder and runner |
| `/exam-boss` | Boss challenge mode |
| `/multiplayer` | Friend duels |
| `/companion` | AI study coach |
| `/leaderboard` | XP rankings |
| `/achievements` | Unlocked badges |
| `/notifications` | Activity updates |
| `/settings` | Profile and preferences |

## Project structure

```text
exam-arena-ai/
├── src/
│   ├── app/            # Routes, layouts, and pages
│   ├── actions/        # Server actions: ai-companion, flashcard, gamification,
│   │                   # long-question, mcq, mock-exam, multiplayer, notification,
│   │                   # pollinations, profile, short-question, study-material,
│   │                   # subject, upload, viva
│   ├── components/     # Layout, UI, and feature components
│   ├── lib/            # Supabase clients, AI helpers, utilities
│   └── middleware.ts   # Session refresh
├── supabase/
│   └── migrations/     # Schema + RLS migrations
├── next.config.ts
└── package.json
```

## Notes

- `AGENTS.md` warns that Next.js 16 has breaking changes from older versions; check `node_modules/next/dist/docs/` before editing framework code.
- Service-role keys are only used in server actions — never expose them with `NEXT_PUBLIC_`.
- Pollinations model names are configurable through env vars so you can swap providers without code changes.
