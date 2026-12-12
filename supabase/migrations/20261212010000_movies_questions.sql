-- Quizit! Phase 3: Filme, Medien, Fragen, Antworten
-- Filme sind öffentlich lesbar (Autovervollständigung). Fragen, Antworten und Medien
-- liest nur der Server mit dem Secret Key: keine Policies = kein Zugriff für anon/authenticated.

create table public.movies (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('tmdb', 'seed', 'manual')),
  external_id text,
  title text not null,
  title_de text not null,
  year int check (year between 1880 and 2100),
  director text,
  "cast" text[] not null default '{}',
  genres text[] not null default '{}',
  popularity numeric,
  attribution text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id)
);

create index movies_title_de_idx on public.movies (lower(title_de));
create index movies_title_idx on public.movies (lower(title));

alter table public.movies enable row level security;
create policy "Filme sind öffentlich lesbar" on public.movies for select using (true);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  movie_id uuid references public.movies (id) on delete cascade,
  type text not null check (type in ('image', 'audio')),
  provider text not null check (provider in ('tmdb', 'upload', 'placeholder')),
  storage_path text not null,
  license_type text not null,
  license_source text not null,
  license_note text,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (provider, storage_path)
);

alter table public.media_assets enable row level security;

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  category_id bigint not null references public.categories (id),
  movie_id uuid references public.movies (id) on delete cascade,
  media_asset_id uuid references public.media_assets (id) on delete set null,
  type text not null check (type in ('pixel_reveal', 'plot', 'year', 'director', 'cast', 'soundtrack')),
  prompt text not null,
  difficulty int not null default 2 check (difficulty between 1 and 5),
  source text not null,
  verified boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  generator_key text unique,
  created_at timestamptz not null default now(),
  check (type <> 'pixel_reveal' or media_asset_id is not null)
);

create index questions_live_idx on public.questions (verified, type);

alter table public.questions enable row level security;

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  text text not null,
  is_correct boolean not null default false,
  unique (question_id, text)
);

-- Genau eine richtige Antwort pro Frage
create unique index answers_one_correct_idx on public.answers (question_id) where is_correct;

alter table public.answers enable row level security;

-- Fragen, die live gehen dürfen: geprüft und (ohne Medien oder mit freigegebener Lizenz)
create view public.live_questions with (security_invoker = true) as
select q.*
from public.questions q
left join public.media_assets m on m.id = q.media_asset_id
where q.verified and (q.media_asset_id is null or m.approved);
