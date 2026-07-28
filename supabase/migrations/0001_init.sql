-- WordleHub initial schema
create extension if not exists "pgcrypto";

-- groups -----------------------------------------------------------------
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  owner_id text not null,
  cutoff_hour smallint not null default 21,
  created_at timestamptz not null default now()
);

create index if not exists groups_code_idx on groups (code);

-- members ------------------------------------------------------------------
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups (id) on delete cascade,
  display_name text not null,
  identifier text not null,
  joined_at timestamptz not null default now(),
  unique (group_id, identifier)
);

create index if not exists members_group_id_idx on members (group_id);
create index if not exists members_identifier_idx on members (identifier);

-- scores ---------------------------------------------------------------------
create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups (id) on delete cascade,
  member_id uuid not null references members (id) on delete cascade,
  puzzle_number integer not null,
  guesses smallint,
  grid text not null,
  submitted_at timestamptz not null default now(),
  unique (group_id, member_id, puzzle_number)
);

create index if not exists scores_group_puzzle_idx on scores (group_id, puzzle_number);

-- Row Level Security ----------------------------------------------------------
-- MVP has no Supabase Auth sessions, so all writes go through API routes using
-- the service role key (which bypasses RLS entirely). The anon key is only
-- ever used for reads and Realtime subscriptions from the browser, so each
-- table gets a public SELECT policy and no anon insert/update/delete policy.

alter table groups enable row level security;
alter table members enable row level security;
alter table scores enable row level security;

create policy "groups are publicly readable"
  on groups for select
  using (true);

create policy "members are publicly readable"
  on members for select
  using (true);

create policy "scores are publicly readable"
  on scores for select
  using (true);

-- Realtime ---------------------------------------------------------------------
alter publication supabase_realtime add table scores;
