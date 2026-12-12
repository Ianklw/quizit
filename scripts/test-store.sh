#!/usr/bin/env bash
# Integrationstest: Import-Speicher (supabase-js) gegen echtes Postgres + PostgREST in Docker.
set -euo pipefail
cd "$(dirname "$0")/.."
NET=quizit-test-net
SECRET=quizit-integration-test-jwt-secret-32-zeichen
docker network create "$NET" >/dev/null 2>&1 || true
cleanup() { docker rm -f quizit-migration-test quizit-postgrest >/dev/null 2>&1 || true; docker network rm "$NET" >/dev/null 2>&1 || true; }
trap cleanup EXIT
KEEP_DB=1 DB_DOCKER_ARGS="--network $NET" ./scripts/test-migrations.sh
docker exec -i quizit-migration-test psql -U postgres -v ON_ERROR_STOP=1 -q <<'SQL'
create role service_role nologin bypassrls;
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
create role authenticator login password 'postgres' noinherit;
grant anon, service_role to authenticator;
truncate public.answers, public.questions, public.media_assets, public.movies cascade;
SQL
docker run -d --name quizit-postgrest --network "$NET" -p 3901:3000 \
  -e PGRST_DB_URI="postgres://authenticator:postgres@quizit-migration-test:5432/postgres" \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$SECRET" \
  postgrest/postgrest:v13.0.4 >/dev/null
for i in $(seq 1 30); do curl -sf http://localhost:3901/ >/dev/null 2>&1 && break; sleep 0.5; done
POSTGREST_URL=http://localhost:3901 POSTGREST_JWT_SECRET="$SECRET" pnpm exec vitest run --config vitest.integration.config.mts
