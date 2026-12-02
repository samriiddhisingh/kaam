# KAAM

**Run your business. Just by talking.**

KAAM is an AI-powered business workspace for independent tutors and small tuition
centres in India. It brings students, attendance, fees and schedules into one
calm dashboard, with a conversational assistant that understands English, Hindi
and Hinglish.

Built with React, TypeScript, Tailwind CSS, Lucide icons and Supabase.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3001.

```bash
npm run build      # typecheck + production build
npm run typecheck  # TypeScript only
npm run preview    # serve the production build
```

## Modes

### Demo mode (default)

With no Supabase environment variables, KAAM runs as a fully working demo:

- Accounts and records are stored in this browser (`localStorage`).
- Every new account starts with realistic sample data, labelled as sample data.
- The assistant runs on a local intent engine and is clearly labelled demo mode.
- Demo login: **demo@kaam.app** / **demo1234** (or create a new account).

Demo passwords are hashed with SHA-256 before being stored locally. This is a
convenience for local exploration, not production-grade account security.

### Supabase mode

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
   This creates the tables, indexes, triggers and Row Level Security policies.
3. In **Project Settings → API**, copy the project URL and the **anon public** key.
4. Create `.env` (never commit it):

   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. Restart the dev server. The app switches to Supabase authentication and database
   operations automatically; the demo badge disappears.

Use only the **anon** key. It is safe in a browser because Row Level Security
restricts every query to `auth.uid() = user_id`. Never put a service-role key in
frontend code.

If email confirmation is enabled in Supabase, signup shows a "check your inbox"
screen before the first login. Set the reset-password redirect to `/login`.

### Data model

| Table | Purpose |
| --- | --- |
| `profiles` | Tutor name and business name, one per auth user |
| `students` | Student records owned by a tutor |
| `classes` | Weekly recurring classes |
| `class_students` | Students assigned to each class |
| `attendance` | One record per student per date (present/absent/late) |
| `payments` | Manually recorded fee payments per month |
| `activities` | Recent workspace activity feed |

## Assistant

The assistant is intentionally honest about its capabilities:

- It reads the workspace records and answers questions such as pending fees,
  weekly absences, monthly collection, missed classes, attendance percentages and
  today's schedule.
- Any attendance change is a **proposal** with student, status and date. Nothing is
  written until the tutor presses **Confirm**; the mutation then goes through the
  same validated data layer as the Attendance page.
- It never claims to have performed an action it did not perform.
- No external AI API is configured in this version. The UI labels it as demo mode
  and uses a deterministic local intent engine. An AI provider can later be wired
  through a server-side proxy without exposing keys in the frontend.

## Project structure

```
src/
  components/        reusable UI, layout, modals
  context/           auth + workspace data providers
  lib/               backend adapters, analytics, assistant, seed data
  pages/             landing, auth, dashboard and workspace pages
supabase/schema.sql  database schema with RLS
```
