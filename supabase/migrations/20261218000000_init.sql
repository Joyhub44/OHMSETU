-- OHMSETU initial schema
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- Every table has row-level security (RLS) enabled. The browser only ever uses the anon key;
-- the service-role key must never be exposed to the frontend.

create extension if not exists "pgcrypto";

-- ───────────────────────── Users & roles ─────────────────────────
create type public.app_role as enum ('learner', 'educator', 'moderator', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Maker' check (char_length(display_name) between 1 and 40),
  avatar_url text,
  bio text check (char_length(bio) <= 500),
  locale text not null default 'en' check (locale in ('en', 'hi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Helper used by policies. SECURITY DEFINER so it can read user_roles regardless of caller RLS.
create or replace function public.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = r);
$$;

-- Create a profile and the default learner role when a user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(new.raw_user_meta_data ->> 'display_name', 40), ''), 'Maker'));
  insert into public.user_roles (user_id, role) values (new.id, 'learner');
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Component Universe ─────────────────────────
-- The MVP ships component content as typed TypeScript data (src/data). These tables let
-- editors manage content in the database later without changing the app's shape.
create table public.component_categories (
  key text primary key,
  label text not null,
  description text not null default ''
);

create table public.components (
  slug text primary key,
  name text not null,
  part_number text,
  category_key text not null references public.component_categories (key),
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  summary text not null,
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.component_specs (
  id bigint generated always as identity primary key,
  component_slug text not null references public.components (slug) on delete cascade,
  parameter text not null,
  value text not null,
  note text,
  sort_order int not null default 0
);

create table public.datasheets (
  id bigint generated always as identity primary key,
  component_slug text not null references public.components (slug) on delete cascade,
  manufacturer text not null,
  document text not null,
  url text check (url is null or url like 'https://%'),
  note text
);

-- ───────────────────────── Learning ─────────────────────────
create table public.learning_paths (
  id text primary key,
  title text not null,
  level text not null,
  description text not null,
  status text not null default 'planned' check (status in ('available', 'planned')),
  sort_order int not null default 0
);

create table public.lessons (
  id text primary key,
  path_id text not null references public.learning_paths (id) on delete cascade,
  title text not null,
  sort_order int not null,
  minutes int not null default 10,
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false
);

create table public.quizzes (
  id bigint generated always as identity primary key,
  lesson_id text not null references public.lessons (id) on delete cascade,
  question text not null,
  options jsonb not null,
  answer_index int not null,
  explanation text not null default ''
);

-- Progress snapshot synced from the client (XP, lessons, achievements, bests).
create table public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  xp int not null default 0 check (xp >= 0 and xp < 10000000),
  updated_at timestamptz not null default now()
);

create table public.achievements (
  id text primary key,
  title text not null,
  description text not null
);

create table public.user_achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null references public.achievements (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- ───────────────────────── Games ─────────────────────────
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null check (game_id in ('circuit-rescue', 'resistance-challenge', 'logic-gates', 'color-code-sprint', 'symbol-match')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  -- Client-reported, so cap it to the maximum score any game can award.
  score int not null check (score between 0 and 50000),
  is_daily boolean not null default false,
  created_at timestamptz not null default now()
);
create index game_sessions_game_score on public.game_sessions (game_id, score desc);

-- Public leaderboard: best score per player per game, exposing only the display name.
create view public.game_leaderboard with (security_invoker = false) as
  select gs.game_id,
         p.display_name,
         max(gs.score) as best_score,
         (array_agg(gs.difficulty order by gs.score desc))[1] as difficulty
  from public.game_sessions gs
  join public.profiles p on p.id = gs.user_id
  group by gs.game_id, gs.user_id, p.display_name;

-- ───────────────────────── Projects ─────────────────────────
create table public.projects (
  slug text primary key,
  title text not null,
  difficulty text not null,
  summary text not null,
  content jsonb not null default '{}'::jsonb,
  author_id uuid references auth.users (id) on delete set null,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.bom_items (
  id bigint generated always as identity primary key,
  project_slug text not null references public.projects (slug) on delete cascade,
  part text not null,
  quantity int not null check (quantity > 0),
  price_min_inr numeric(10, 2),
  price_max_inr numeric(10, 2),
  note text
);

-- ───────────────────────── Virtual Lab ─────────────────────────
create table public.circuit_designs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  data jsonb not null check (pg_column_size(data) < 200000),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index circuit_designs_owner on public.circuit_designs (owner_id, updated_at desc);

-- Normalised view of a design's parts and wires, for analytics and future collaboration features.
create table public.circuit_components (
  id bigint generated always as identity primary key,
  design_id uuid not null references public.circuit_designs (id) on delete cascade,
  part_id text not null,
  kind text not null,
  value numeric,
  holes text[] not null
);

create table public.circuit_connections (
  id bigint generated always as identity primary key,
  design_id uuid not null references public.circuit_designs (id) on delete cascade,
  from_hole text not null,
  to_hole text not null
);

create table public.simulation_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  design_id uuid references public.circuit_designs (id) on delete set null,
  converged boolean not null,
  iterations int not null,
  created_at timestamptz not null default now()
);

create table public.simulation_results (
  session_id uuid primary key references public.simulation_sessions (id) on delete cascade,
  node_voltages jsonb not null,
  element_results jsonb not null
);

-- ───────────────────────── Library, community, notifications ─────────────────────────
create table public.saved_content (
  user_id uuid not null references auth.users (id) on delete cascade,
  content_type text not null check (content_type in ('component', 'project', 'lesson')),
  content_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, content_type, content_id)
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 140),
  body text not null check (char_length(body) <= 20000),
  circuit_id uuid references public.circuit_designs (id) on delete set null,
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  link text check (link is null or link like '/%'),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user on public.notifications (user_id, created_at desc);

-- ───────────────────────── updated_at triggers ─────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger circuit_designs_touch before update on public.circuit_designs for each row execute function public.touch_updated_at();
create trigger community_posts_touch before update on public.community_posts for each row execute function public.touch_updated_at();

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.component_categories enable row level security;
alter table public.components enable row level security;
alter table public.component_specs enable row level security;
alter table public.datasheets enable row level security;
alter table public.learning_paths enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;
alter table public.user_progress enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.game_sessions enable row level security;
alter table public.projects enable row level security;
alter table public.bom_items enable row level security;
alter table public.circuit_designs enable row level security;
alter table public.circuit_components enable row level security;
alter table public.circuit_connections enable row level security;
alter table public.simulation_sessions enable row level security;
alter table public.simulation_results enable row level security;
alter table public.saved_content enable row level security;
alter table public.community_posts enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;

-- Profiles: public display names, owner edits own.
create policy "profiles readable" on public.profiles for select using (true);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Roles: users see their own; only admins manage.
create policy "roles self read" on public.user_roles for select using (auth.uid() = user_id or public.has_role('admin'));
create policy "roles admin manage" on public.user_roles for all using (public.has_role('admin')) with check (public.has_role('admin'));

-- Published learning content is public; educators/admins manage it.
create policy "categories public" on public.component_categories for select using (true);
create policy "components public" on public.components for select using (published or public.has_role('educator') or public.has_role('admin'));
create policy "specs public" on public.component_specs for select using (true);
create policy "datasheets public" on public.datasheets for select using (true);
create policy "paths public" on public.learning_paths for select using (true);
create policy "lessons public" on public.lessons for select using (published or public.has_role('educator') or public.has_role('admin'));
create policy "quizzes public" on public.quizzes for select using (true);
create policy "achievements public" on public.achievements for select using (true);
create policy "projects public" on public.projects for select using (published or author_id = auth.uid() or public.has_role('admin'));
create policy "bom public" on public.bom_items for select using (true);

create policy "content editors" on public.components for all using (public.has_role('educator') or public.has_role('admin')) with check (public.has_role('educator') or public.has_role('admin'));
create policy "lessons editors" on public.lessons for all using (public.has_role('educator') or public.has_role('admin')) with check (public.has_role('educator') or public.has_role('admin'));
create policy "projects authors" on public.projects for all using (author_id = auth.uid() or public.has_role('admin')) with check (author_id = auth.uid() or public.has_role('admin'));

-- Private per-user data: owner only.
create policy "progress owner" on public.user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user achievements owner" on public.user_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved owner" on public.saved_content for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications owner read" on public.notifications for select using (auth.uid() = user_id);
create policy "notifications owner mark read" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "simulations owner" on public.simulation_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "simulation results owner" on public.simulation_results for all
  using (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = auth.uid()))
  with check (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = auth.uid()));

-- Games: players insert their own sessions and read their own; the leaderboard view exposes aggregates.
create policy "games insert own" on public.game_sessions for insert with check (auth.uid() = user_id);
create policy "games read own" on public.game_sessions for select using (auth.uid() = user_id);

-- Circuits: owner full access; anyone can read public designs.
create policy "circuits owner" on public.circuit_designs for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "circuits public read" on public.circuit_designs for select using (is_public);
create policy "circuit parts follow design" on public.circuit_components for all
  using (exists (select 1 from public.circuit_designs d where d.id = design_id and (d.owner_id = auth.uid() or d.is_public)))
  with check (exists (select 1 from public.circuit_designs d where d.id = design_id and d.owner_id = auth.uid()));
create policy "circuit wires follow design" on public.circuit_connections for all
  using (exists (select 1 from public.circuit_designs d where d.id = design_id and (d.owner_id = auth.uid() or d.is_public)))
  with check (exists (select 1 from public.circuit_designs d where d.id = design_id and d.owner_id = auth.uid()));

-- Community: published content is public; authors manage their own; moderators can hide.
create policy "posts read" on public.community_posts for select using (status = 'published' or author_id = auth.uid() or public.has_role('moderator'));
create policy "posts write own" on public.community_posts for insert with check (auth.uid() = author_id);
create policy "posts update own or mod" on public.community_posts for update using (auth.uid() = author_id or public.has_role('moderator'));
create policy "posts delete own" on public.community_posts for delete using (auth.uid() = author_id or public.has_role('admin'));
create policy "comments read" on public.comments for select using (status = 'published' or author_id = auth.uid() or public.has_role('moderator'));
create policy "comments write own" on public.comments for insert with check (auth.uid() = author_id);
create policy "comments update own or mod" on public.comments for update using (auth.uid() = author_id or public.has_role('moderator'));
create policy "comments delete own" on public.comments for delete using (auth.uid() = author_id or public.has_role('admin'));

-- The leaderboard view runs with the owner's rights so it can aggregate across players,
-- but it only exposes game_id, display_name, best score and difficulty.
grant select on public.game_leaderboard to anon, authenticated;

-- ───────────────────────── Seed reference rows ─────────────────────────
insert into public.component_categories (key, label) values
  ('passive', 'Passive components'), ('semiconductor', 'Semiconductors'), ('analog', 'Analog ICs'),
  ('digital', 'Digital logic'), ('power', 'Power electronics'), ('microcontroller', 'Microcontrollers'),
  ('sensor', 'Sensors & modules'), ('electromechanical', 'Switches & electromechanical');

insert into public.achievements (id, title, description) values
  ('first-lesson', 'First Light', 'Complete your first lesson.'),
  ('foundations', 'Foundations Laid', 'Complete the entire Beginner path.'),
  ('perfect-quiz', 'Zero Error', 'Score 100% on a knowledge check.'),
  ('first-sim', 'Power On', 'Run your first circuit in the Virtual Lab.'),
  ('first-game', 'Player One', 'Finish any OHMSETU Play game.'),
  ('all-games', 'Arcade Engineer', 'Set a best score in all five games.'),
  ('collector', 'Parts Bin', 'Save 5 components to your library.'),
  ('explorer', 'Component Cartographer', 'Explore 10 different component pages.'),
  ('streak-3', 'On a Roll', 'Learn on 3 consecutive days.'),
  ('xp-1000', 'Kilo-XP', 'Earn 1,000 XP.');
