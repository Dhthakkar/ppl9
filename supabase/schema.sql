-- Parker Premier League (PPL 09) Production PostgreSQL Schema (Supabase)
-- Includes Row-Level Security (RLS) for Guest Reads, Authenticated Pledges, and Committee Admin Writes.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  city text,
  role text not null default 'member' check (role in ('member', 'committee_admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.seasons (
  id text primary key,
  label text not null,
  venue text not null,
  teams_count int not null default 16,
  matches_count int not null default 23,
  status text not null default 'ongoing'
);

create table if not exists public.teams (
  id text primary key,
  season_id text not null references public.seasons(id),
  name text not null,
  short_code text not null,
  group_code text not null check (group_code in ('A', 'B', 'C', 'D')),
  color_primary text not null,
  color_secondary text not null,
  motto text
);

-- Privacy-first: Personal player phone numbers are intentionally excluded from public tables.
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  team_id text not null references public.teams(id) on delete cascade,
  name text not null,
  role text not null,
  sold_price int not null default 0,
  is_veteran_50_plus boolean not null default false
);

create table if not exists public.matches (
  id text primary key,
  season_id text not null references public.seasons(id),
  match_no int not null,
  stage text not null default 'League',
  group_code text,
  match_date text not null,
  team1_id text not null references public.teams(id),
  team2_id text not null references public.teams(id),
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed')),
  t1_runs int, t1_wkts int, t1_overs numeric(4,1),
  t2_runs int, t2_wkts int, t2_overs numeric(4,1),
  winner_id text references public.teams(id),
  fours int not null default 0,
  sixes int not null default 0,
  top_batter_name text, top_batter_runs int,
  top_bowler_name text, top_bowler_wkts int,
  note text,
  updated_at timestamptz not null default now()
);

-- Shree Jalaram Gaushala, Bhabhar — Joyful Celebration Pledges ("Khushi ni Seva")
create table if not exists public.gaushala_pledges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  donor_name text not null,
  relation_city text,
  target_type text not null check (target_type in ('player', 'team', 'match')),
  target_name text not null,
  trigger_event text not null,
  amount_inr int not null check (amount_inr >= 11),
  hits int not null default 1 check (hits >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.sponsor_inquiries (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  preferred_slot text not null,
  contact text not null,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.seasons enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.gaushala_pledges enable row level security;
alter table public.sponsor_inquiries enable row level security;

-- Public Read Policies (Guest Mode works seamlessly with zero sign-up friction)
create policy "Public read seasons" on public.seasons for select using (true);
create policy "Public read teams" on public.teams for select using (true);
create policy "Public read players" on public.players for select using (true);
create policy "Public read matches" on public.matches for select using (true);
create policy "Public read pledges" on public.gaushala_pledges for select using (true);

-- Authenticated Community Pledges & Public Sponsor Inquiries
create policy "Auth users announce pledges" on public.gaushala_pledges
  for insert with check (auth.uid() is not null);
create policy "Anyone can submit sponsor inquiry" on public.sponsor_inquiries
  for insert with check (true);

-- Committee Admin Only Writes (Server-enforced RBAC)
create policy "Committee admin manage matches" on public.matches
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'committee_admin')
  );
create policy "Committee admin manage players" on public.players
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'committee_admin')
  );
create policy "Committee admin update pledge hits" on public.gaushala_pledges
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'committee_admin')
  );
