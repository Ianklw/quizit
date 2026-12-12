#!/usr/bin/env bash
# Prüft alle Migrationen gegen ein frisches Postgres (Docker) mit einem
# minimalen Supabase-Auth-Stub. Ersetzt nicht `supabase db reset`, fängt aber SQL-Fehler früh ab.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=quizit-migration-test
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" ${DB_DOCKER_ARGS:-} -e POSTGRES_PASSWORD=postgres postgres:17-alpine >/dev/null
if [ "${KEEP_DB:-}" != "1" ]; then trap 'docker rm -f "$NAME" >/dev/null' EXIT; fi
until docker exec "$NAME" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 1
psql() { docker exec -i "$NAME" psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
psql <<'SQL'
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create role anon; create role authenticated;
SQL
for f in supabase/migrations/*.sql; do
  echo "→ $f"
  psql < "$f"
done
psql <<'SQL'
grant usage on schema public to anon, authenticated;
grant select, insert, update on all tables in schema public to anon, authenticated;
do $$
declare missing text;
begin
  select string_agg(relname, ', ') into missing
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
  if missing is not null then raise exception 'RLS fehlt bei: %', missing; end if;
end $$;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into public.profiles (id, username) values ('00000000-0000-0000-0000-000000000001', 'kino_fan');
do $$ begin
  insert into public.profiles (id, username) values ('00000000-0000-0000-0000-000000000002', 'fremd');
  raise exception 'Fremdes Profil konnte angelegt werden';
exception when insufficient_privilege then null;
end $$;
do $$ begin
  insert into public.categories (slug, name) values ('hack', 'Hack');
  raise exception 'Kategorie ohne Admin-Rechte angelegt';
exception when insufficient_privilege then null;
end $$;
do $$ begin
  if (select count(*) from public.categories) <> 5 then raise exception 'Seed-Kategorien fehlen'; end if;
end $$;
reset role;
-- Testdaten als Server (Superuser = wie Secret Key)
insert into public.movies (id, source, external_id, title, title_de, year, attribution)
  values ('10000000-0000-0000-0000-000000000001', 'tmdb', '603', 'The Matrix', 'Matrix', 1999, 'TMDB');
insert into public.media_assets (id, movie_id, type, provider, storage_path, license_type, license_source, approved)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'image', 'tmdb', '/x.jpg', 'tmdb-api', 'TMDB', false);
insert into public.questions (id, category_id, movie_id, media_asset_id, type, prompt, source, verified)
  values ('30000000-0000-0000-0000-000000000001', (select id from public.categories where slug = 'pixel'),
          '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'pixel_reveal', 'Welcher Film?', 'tmdb', true);
insert into public.answers (question_id, text, is_correct) values
  ('30000000-0000-0000-0000-000000000001', 'Matrix', true),
  ('30000000-0000-0000-0000-000000000001', 'Inception', false);
do $$ begin
  insert into public.answers (question_id, text, is_correct) values ('30000000-0000-0000-0000-000000000001', 'Tron', true);
  raise exception 'Zweite richtige Antwort wurde akzeptiert';
exception when unique_violation then null;
end $$;
do $$ begin
  insert into public.questions (category_id, type, prompt, source) values (1, 'pixel_reveal', 'ohne Bild', 'x');
  raise exception 'Pixel-Frage ohne Bild wurde akzeptiert';
exception when check_violation then null;
end $$;
do $$ begin
  if (select count(*) from public.live_questions) <> 0 then raise exception 'Frage ohne Bildfreigabe ist live'; end if;
  update public.media_assets set approved = true;
  if (select count(*) from public.live_questions) <> 1 then raise exception 'Freigegebene Frage fehlt'; end if;
end $$;
set role anon;
do $$ begin
  if (select count(*) from public.movies) <> 1 then raise exception 'Filme nicht öffentlich lesbar'; end if;
  if (select count(*) from public.questions) <> 0 then raise exception 'Fragen für anon sichtbar'; end if;
  if (select count(*) from public.answers) <> 0 then raise exception 'Antworten für anon sichtbar'; end if;
  if (select count(*) from public.media_assets) <> 0 then raise exception 'Medien für anon sichtbar'; end if;
end $$;
SQL
echo "✓ Migrationen und RLS-Prüfungen erfolgreich"
