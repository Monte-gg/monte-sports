-- ============================================================================
-- MONTE SPORTS — Complete Supabase PostgreSQL Schema, RLS & Realtime Setup
-- Run this script in your Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. USER PROFILES & SYNCED PREFERENCES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'Sports Fan',
  avatar_url text,
  role text not null default 'fan' check (role in ('fan', 'reporter', 'admin')),
  favorite_sports text[] not null default array['football', 'rugby', 'athletics'],
  favorite_teams text[] not null default array[]::text[],
  favorite_leagues text[] not null default array['fkf-pl', 'epl'],
  starred_matches text[] not null default array[]::text[],
  notification_prefs jsonb not null default '{"goals": true, "kickoff": true, "fulltime": true, "kenyaNews": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row when a new Supabase user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Monte Member')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to check if current user is an authorized Reporter or Admin
create or replace function public.is_reporter_or_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('reporter', 'admin')
  );
$$;

-- 2. LIVE MATCHES & LOCAL/KENYAN REPORTER FIXTURES
create table if not exists public.matches (
  id text primary key,
  sport text not null default 'football',
  league_id text not null default 'fkf-pl',
  league_name text not null default 'FKF Premier League',
  country text not null default 'Kenya',
  is_kenya boolean not null default true,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'finished')),
  live_clock text not null default '15:00',
  period_detail text default '',
  kickoff_date text not null,
  kickoff_time text not null default '15:00',
  home_team_id text not null,
  home_team_name text not null,
  home_team_short text not null,
  home_team_color text not null default '#16A34A',
  away_team_id text not null,
  away_team_name text not null,
  away_team_short text not null,
  away_team_color text not null default '#2563EB',
  home_score integer not null default 0,
  away_score integer not null default 0,
  venue text not null default 'Nyayo National Stadium',
  city text not null default 'Nairobi, Kenya',
  broadcast text[] not null default array['KBC Channel 1', 'Azam Sports HD'],
  ticket_url text default '',
  stats jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 3. MINUTE-BY-MINUTE LIVE MATCH TIMELINE EVENTS
create table if not exists public.match_events (
  id uuid primary key default gen_random_uuid(),
  match_id text not null references public.matches(id) on delete cascade,
  event_type text not null, -- 'kickoff', 'goal', 'point', 'try', 'yellow_card', 'red_card', 'sub', 'period_break', 'fulltime'
  minute_label text not null,
  team_side text not null default 'neutral' check (team_side in ('home', 'away', 'neutral')),
  player_name text default '',
  assist_name text default '',
  detail text default '',
  score_snapshot text default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_match_events_match_id on public.match_events(match_id, created_at desc);

-- 4. FAN ZONE: WIN / DRAW / WIN VOTES & MAN OF THE MATCH VOTES
create table if not exists public.match_votes (
  id uuid primary key default gen_random_uuid(),
  match_id text not null,
  voter_key text not null,
  pick text not null check (pick in ('home', 'draw', 'away')),
  created_at timestamptz not null default now(),
  unique(match_id, voter_key)
);

create table if not exists public.motm_votes (
  id uuid primary key default gen_random_uuid(),
  match_id text not null,
  voter_key text not null,
  player_name text not null,
  created_at timestamptz not null default now(),
  unique(match_id, voter_key)
);

-- 5. FAN ZONE: REALTIME MATCH BANTER / LIVE CHAT
create table if not exists public.match_chat (
  id uuid primary key default gen_random_uuid(),
  match_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null default 'Guest Fan',
  author_team text default '',
  message text not null check (char_length(message) between 1 and 400),
  created_at timestamptz not null default now()
);

create index if not exists idx_match_chat_match_id on public.match_chat(match_id, created_at asc);

-- 6. FREE SQUAD PREDICTION LEAGUES
create table if not exists public.prediction_leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,
  owner_id uuid references auth.users(id) on delete set null,
  owner_name text not null default 'Squad Captain',
  created_at timestamptz not null default now()
);

create table if not exists public.prediction_members (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.prediction_leagues(id) on delete cascade,
  user_key text not null,
  display_name text not null,
  exact_hits integer not null default 0,
  outcome_hits integer not null default 0,
  total_points integer not null default 0,
  joined_at timestamptz not null default now(),
  unique(league_id, user_key)
);

create table if not exists public.match_predictions (
  id uuid primary key default gen_random_uuid(),
  league_id uuid references public.prediction_leagues(id) on delete cascade,
  match_id text not null,
  user_key text not null,
  home_pred integer not null check (home_pred >= 0),
  away_pred integer not null check (away_pred >= 0),
  points_awarded integer not null default 0,
  updated_at timestamptz not null default now(),
  unique(match_id, user_key)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.match_events enable row level security;
alter table public.match_votes enable row level security;
alter table public.motm_votes enable row level security;
alter table public.match_chat enable row level security;
alter table public.prediction_leagues enable row level security;
alter table public.prediction_members enable row level security;
alter table public.match_predictions enable row level security;

-- Profiles: public basic read, owner update
drop policy if exists "Profiles viewable by everyone" on public.profiles;
create policy "Profiles viewable by everyone" on public.profiles for select using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Matches & Events: public read, role-protected write ('reporter' or 'admin')
drop policy if exists "Matches viewable by everyone" on public.matches;
create policy "Matches viewable by everyone" on public.matches for select using (true);

drop policy if exists "Reporters can insert matches" on public.matches;
create policy "Reporters can insert matches" on public.matches
  for insert with check (public.is_reporter_or_admin());

drop policy if exists "Reporters can update matches" on public.matches;
create policy "Reporters can update matches" on public.matches
  for update using (public.is_reporter_or_admin());

drop policy if exists "Match events viewable by everyone" on public.match_events;
create policy "Match events viewable by everyone" on public.match_events for select using (true);

drop policy if exists "Reporters can insert match events" on public.match_events;
create policy "Reporters can insert match events" on public.match_events
  for insert with check (public.is_reporter_or_admin());

-- Fan Zone Votes & Live Chat: readable & participatable by fans
drop policy if exists "Votes readable by all" on public.match_votes;
create policy "Votes readable by all" on public.match_votes for select using (true);

drop policy if exists "Fans can cast match vote" on public.match_votes;
create policy "Fans can cast match vote" on public.match_votes for insert with check (true);

drop policy if exists "MOTM votes readable by all" on public.motm_votes;
create policy "MOTM votes readable by all" on public.motm_votes for select using (true);

drop policy if exists "Fans can cast MOTM vote" on public.motm_votes;
create policy "Fans can cast MOTM vote" on public.motm_votes for insert with check (true);

drop policy if exists "Chat readable by all" on public.match_chat;
create policy "Chat readable by all" on public.match_chat for select using (true);

drop policy if exists "Fans can post match chat" on public.match_chat;
create policy "Fans can post match chat" on public.match_chat for insert with check (true);

-- Squad Prediction Leagues
drop policy if exists "Prediction leagues readable by all" on public.prediction_leagues;
create policy "Prediction leagues readable by all" on public.prediction_leagues for select using (true);

drop policy if exists "Users can create prediction leagues" on public.prediction_leagues;
create policy "Users can create prediction leagues" on public.prediction_leagues for insert with check (true);

drop policy if exists "Prediction members readable by all" on public.prediction_members;
create policy "Prediction members readable by all" on public.prediction_members for select using (true);

drop policy if exists "Users can join prediction leagues" on public.prediction_members;
create policy "Users can join prediction leagues" on public.prediction_members for insert with check (true);

drop policy if exists "Predictions readable by all" on public.match_predictions;
create policy "Predictions readable by all" on public.match_predictions for select using (true);

drop policy if exists "Users can submit predictions" on public.match_predictions;
create policy "Users can submit predictions" on public.match_predictions for insert with check (true);

drop policy if exists "Users can update own predictions" on public.match_predictions;
create policy "Users can update own predictions" on public.match_predictions for update using (true);

-- ============================================================================
-- ENABLE SUPABASE REALTIME BROADCASTING
-- ============================================================================
do $$
begin
  alter publication supabase_realtime add table public.matches;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.match_events;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.match_chat;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.match_votes;
exception when duplicate_object then null;
end $$;
