# AI Career Intelligence Platform — Next.js

A full rewrite of the original Streamlit app in Next.js 14 (App Router) + TypeScript,
Tailwind CSS, shadcn-style UI primitives, Supabase Auth (cookie-based, via `@supabase/ssr`),
and Groq for all AI calls.

## What changed vs. the Streamlit version

- **Auth**: Supabase sessions now live in httpOnly cookies managed by `middleware.ts` and
  `@supabase/ssr`. The old localStorage <-> query-param token bridge (`_inject_token_bridge`,
  `persist_tokens_to_browser`) is gone — Next.js middleware handles session refresh and
  route protection natively.
- **Pages**: each Streamlit "page" (`home`, `resume`, `jobs`, `email`, `dashboard`) is now a
  real route under `app/(app)/`, with its own URL, instead of `st.session_state["page"]`.
- **AI calls**: every Groq prompt from the Python files was ported 1:1 into Next.js API
  routes under `app/api/`, so the prompts and scoring logic behave the same.
- **Charts**: Plotly → Recharts (kept the same dark theme + purple/lime accent colors).
- **PDF**: PyMuPDF (extraction) → `pdf-parse`; ReportLab (generation) → `pdf-lib`.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from your Supabase project settings
   - `GROQ_API_KEY` — from console.groq.com
   - `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` — from developer.adzuna.com (optional; falls back to AI-generated jobs if missing)
3. Run `supabase_setup.sql` in your Supabase project's SQL editor to create the
   `user_activity` and `resume_scores` tables (with row-level security policies).
4. `npm run dev` and open http://localhost:3000

## Project structure

```
app/
  login/page.tsx           sign in / sign up
  (app)/layout.tsx          protected shell: sidebar + auth guard
  (app)/home/page.tsx        dashboard overview
  (app)/resume/page.tsx      resume analyzer + improver
  (app)/jobs/page.tsx        job scraper
  (app)/email/page.tsx       email generator
  (app)/dashboard/page.tsx   market trends / salary / skills
  api/                       route handlers calling Groq / Adzuna / Supabase
lib/
  supabase/client.ts         browser Supabase client
  supabase/server.ts         server Supabase client (Server Components, API routes)
  db.ts                      activity logging + fetchers (ports db.py)
  groq.ts                    shared Groq client + score-extraction helper
middleware.ts                session refresh + route protection
components/ui/               lightweight shadcn-style primitives (button, card, input, tabs, dialog, ...)
components/sidebar.tsx       nav + sign-out confirm dialog
```

## Notes

- The UI components in `components/ui/` are hand-written, shadcn-styled primitives (no
  Radix dependency) to keep the install light. If you'd rather use the real shadcn/ui CLI
  (`npx shadcn@latest init`), you can swap them in — the class names/usage match closely.
- `pdf-parse` and `pdf-lib` run only in Node.js route handlers (`export const runtime = "nodejs"`),
  not in the Edge runtime.
