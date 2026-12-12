-- Quizit! Phase 0: Profile und Kategorien
-- Row Level Security ist für alle Tabellen aktiviert.

-- Profile: 1:1 zu auth.users. Gäste spielen ohne Profil.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  avatar text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profile sind öffentlich lesbar (Ranglisten)"
  on public.profiles for select
  using (true);

create policy "Eigenes Profil anlegen"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

create policy "Eigenes Profil ändern"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Kategorien (hierarchisch, z. B. Filme & Serien > Pixel-Reveal)
create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  parent_id bigint references public.categories (id) on delete restrict,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index categories_parent_id_idx on public.categories (parent_id);

alter table public.categories enable row level security;

-- Alle dürfen lesen; schreiben nur mit Service-Rolle (Admin-Bereich, Phase 7).
create policy "Kategorien sind öffentlich lesbar"
  on public.categories for select
  using (true);

insert into public.categories (slug, name, sort_order) values ('filme-serien', 'Filme & Serien', 0);

insert into public.categories (slug, name, parent_id, sort_order)
select v.slug, v.name, c.id, v.sort_order
from (values
  ('pixel', 'Pixel-Reveal', 1),
  ('handlung', 'Handlung', 2),
  ('fakten', 'Fakten', 3),
  ('soundtrack', 'Soundtrack', 4)
) as v (slug, name, sort_order)
cross join public.categories c
where c.slug = 'filme-serien';
