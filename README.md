# WordleHub

Paste your Wordle result once, it shows up on every group's leaderboard.
No accounts — identity is just a persistent token in your browser (or you
can wire up phone numbers later).

Built with Next.js 14 (App Router), Supabase (Postgres + Realtime), and
Tailwind CSS.

## How it works

- Create a group and get a 6-character join code (e.g. `GOLF42`).
- Share the join link (`/join/<code>`) with friends.
- Anyone pastes their daily Wordle share text once and checks off every
  group they want it posted to.
- Each group has a live-updating leaderboard for the current puzzle,
  ranked by fewest guesses.

## Project structure

```
src/
  app/
    page.tsx                     home: create/join CTAs, submit score
    create/page.tsx              create a group
    join/[code]/page.tsx         shareable join link
    groups/[code]/page.tsx       group leaderboard
    api/
      groups/route.ts                     POST create group
      groups/[code]/join/route.ts         POST join group
      groups/[code]/scores/route.ts       GET scores for a puzzle
      scores/route.ts                     POST submit score to 1+ groups
  components/
    SubmitScoreModal.tsx   paste + parse + preview + submit to groups
    GroupLeaderboard.tsx   leaderboard UI + Supabase Realtime subscription
    JoinGroupForm.tsx      display-name input used by /join and the
                           leaderboard's "you haven't joined" prompt
    ScoreRow.tsx           one leaderboard row, tap to expand the grid
    CopyLinkButton.tsx     copies the join link to the clipboard
  lib/
    parseWordle.ts   regex parser for pasted Wordle share text
    puzzle.ts        current puzzle number (Wordle #1 = June 19, 2021)
    groupCode.ts      random NATO-alphabet + 2-digit group code
    identity.ts       browser-persisted wh_token (localStorage)
    scoring.ts        sort order / rank medals / score formatting
    supabase/
      client.ts   browser client (anon key)
      server.ts   server-side read client (anon key)
      admin.ts    server-only write client (service role key)
      types.ts    hand-written Database types
supabase/
  migrations/0001_init.sql   groups / members / scores schema + RLS
```

## Setup

### 1. Create a Supabase project

Create a project at [supabase.com](https://supabase.com), then grab three
values from **Project Settings → API**:

- Project URL
- `anon` public key
- `service_role` secret key (server-only — never expose this to the browser)

### 2. Run the migration

Open the SQL Editor in your Supabase project and run the contents of
`supabase/migrations/0001_init.sql` (or apply it with the Supabase CLI:
`supabase db push` after `supabase link`).

This creates the `groups`, `members`, and `scores` tables, enables Row
Level Security with public read policies (writes only ever happen through
this app's API routes using the service role key, which bypasses RLS), and
adds the `scores` table to the `supabase_realtime` publication so inserts
stream to connected clients.

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the three values from step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Install and run locally

```
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it into [Vercel](https://vercel.com/new).
3. Add the same three environment variables from `.env.example` in the
   Vercel project's **Settings → Environment Variables**.
4. Deploy. No build configuration changes are needed — it's a standard
   Next.js App Router project.

## Notes on identity (MVP)

There's no login. On first visit, the browser generates a UUID and stores
it in `localStorage` under `wh_token`. That token is a member's
`identifier` in the `members` table and is sent with every join/submit
request. Clearing browser storage or switching devices means starting
over as a "new" member — swap in real phone-number verification or
Supabase Auth when you're ready to go beyond MVP.
