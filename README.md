# Dially Track — Daily Habit Tracker

A production-ready daily habit tracker built with Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma, PostgreSQL, and Auth.js.

## Features

- Monthly spreadsheet-style habit grid (habits as rows, dates as columns), split into color-coded weekly sections
- Daily completion bar chart and circular weekly progress rings
- Monthly stats: completion rate, current streak, longest streak, active habit count
- Add, edit, delete, and drag-to-reorder habits with custom icon + color
- Click-to-toggle daily completions, with full historical records kept across months
- Month/year navigation, correctly handling different month lengths and leap years
- Email/password authentication (Auth.js + Credentials provider), passwords hashed with bcrypt
- All data persisted in PostgreSQL via Prisma; every page and mutation is backed by a real API route — nothing is hardcoded
- Responsive layout for desktop, tablet, and mobile

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS, Lucide icons
- **Charts:** Recharts (bar chart) + custom SVG (circular progress rings)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** Auth.js (NextAuth v5) with the Credentials provider and the Prisma adapter

## Prerequisites

- Node.js 20+
- A PostgreSQL database (a `docker-compose.yml` is included to run one locally)

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy the example file and fill in real values:

```bash
cp .env.example .env
```

- `DATABASE_URL` — your Postgres connection string (the default matches the bundled `docker-compose.yml`)
- `AUTH_SECRET` — a random secret used to sign sessions. Generate one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- `NEXTAUTH_URL` — `http://localhost:3000` for local development

## 3. Start PostgreSQL

If you don't already have a Postgres instance, start the bundled one with Docker:

```bash
docker compose up -d
```

This runs Postgres on `localhost:5432` with user/password `postgres` and database `dially_track`, matching the default `DATABASE_URL` in `.env.example`.

## 4. Set up the database schema

```bash
npx prisma migrate dev --name init
```

This creates all tables (`users`, `accounts`, `sessions`, `habits`, `habit_entries`, etc.) defined in `prisma/schema.prisma`.

## 5. (Optional) Seed demo data

```bash
npm run prisma:seed
```

This creates a demo account you can sign in with immediately:

- **Email:** `demo@dially.app`
- **Password:** `demo1234`

It also seeds 5 sample habits with ~45 days of randomized history so the charts, streaks, and grid have real data to show.

## 6. Run the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login` if you're not signed in — use the demo account above, or register a new one from the login page.

## Production build

```bash
npm run build
npm run start
```

`npm run build` runs `prisma generate` automatically before compiling. Make sure `DATABASE_URL` points at a real, migrated database and that `AUTH_SECRET` / `NEXTAUTH_URL` are set in your deployment environment.

## Project Structure

```
prisma/
  schema.prisma        # User, Account, Session, Habit, HabitEntry models
  seed.ts               # Demo user + sample habit history
src/
  app/
    api/
      auth/[...nextauth]/route.ts  # Auth.js handlers
      auth/register/route.ts       # Sign-up endpoint
      habits/route.ts              # List / create habits
      habits/[id]/route.ts         # Update / delete a habit
      habits/reorder/route.ts      # Persist drag-and-drop order
      entries/route.ts             # Toggle a day's completion
    login/page.tsx
    register/page.tsx
    page.tsx            # Dashboard (server component, auth-gated)
  components/
    dashboard/           # Header, month nav, stats, charts, grid, modals
    providers/           # NextAuth SessionProvider wrapper
  hooks/
    use-habits.ts         # Client-side data fetching + optimistic mutations
  lib/
    auth.ts               # Auth.js configuration
    prisma.ts             # Prisma client singleton
    validations.ts         # Zod schemas for all API input
    date-utils.ts          # Month/week calendar helpers (leap-year safe)
    stats.ts               # Streak + completion-rate calculations
    habit-icons.tsx        # Icon name -> Lucide component map
  middleware.ts           # Redirects unauthenticated requests to /login
```

## Notes on correctness

- All statistics (completion rate, current streak, longest streak) are computed from real stored `HabitEntry` rows — there are no mocked or hardcoded numbers anywhere in the UI.
- Streaks are computed from each habit's **full** history (not just the visible month), so a streak that started last month still counts correctly when you're viewing the current month.
- Month generation uses `date-fns`, which correctly handles 28/29/30/31-day months and leap years without any special-casing in application code.
- Every mutation (add/edit/delete/reorder habit, toggle a day) goes through an authenticated API route that checks the requesting user owns the habit before writing to the database.
