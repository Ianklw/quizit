#!/usr/bin/env bash
# Prüft alle Migrationen gegen ein frisches Postgres (Docker) mit einem
# minimalen Supabase-Auth-Stub. Ersetzt nicht `supabase db reset`, fängt aber SQL-Fehler früh ab.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=quizit-migration-test
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -e POSTGRES_PASSWORD=postgres postgres:17-alpine >/dev/null
trap 'docker rm -f "$NAME" >/dev/null' EXIT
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
SQL
echo "✓ Migrationen und RLS-Prüfungen erfolgreich"
