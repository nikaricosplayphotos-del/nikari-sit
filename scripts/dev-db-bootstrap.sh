#!/usr/bin/env bash
# Bootstraps the LOCAL Supabase Postgres for NIKARI development.
#
# The repo's migration history is NOT fresh-install safe (see AGENTS.md):
#   - supabase/schema.sql is the canonical "instalação nova" bootstrap.
#   - schema.sql has a forward reference (users -> photos) so it must be
#     applied a few times until it converges (every statement is idempotent).
#   - schema.sql references cosplay_* tables in policies/indexes but does not
#     create them; those come from the additive migrations.
#   - migrations 20250615_* and 20250617_* `drop table site_settings` and
#     assume a pre-existing DB, so they must be skipped on a clean database.
#   - the local stack only auto-grants TRUNCATE/REFERENCES/TRIGGER to anon/
#     authenticated; we add the standard Supabase grants (RLS still applies).
#
# Prerequisite: `supabase start` must already be running.
# Usage: bash scripts/dev-db-bootstrap.sh
set -euo pipefail

DB_CONTAINER="${DB_CONTAINER:-supabase_db_workspace}"
ADMIN_EMAIL="${ADMIN_EMAIL:-matteuseloipessoal@gmail.com}" # auto-promoted to admin by handle_new_user trigger
ADMIN_PASSWORD="${ADMIN_PASSWORD:-NikariDev123!}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

psql() { docker exec -i "$DB_CONTAINER" psql -U postgres -d postgres "$@"; }

echo "==> Applying schema.sql (multi-pass for forward references)"
for _ in 1 2 3; do
  psql >/dev/null 2>&1 < "$ROOT_DIR/supabase/schema.sql" || true
done

echo "==> Applying additive migrations (excluding destructive 20250615 / 20250617)"
for f in $(ls "$ROOT_DIR"/supabase/migrations/*.sql | sort); do
  case "$(basename "$f")" in
    20250615_*|20250617_*) echo "    skip $(basename "$f")"; continue ;;
  esac
  psql >/dev/null 2>&1 < "$f" || true
done

echo "==> Re-applying schema.sql (adds cosplay_* policies/indexes)"
psql >/dev/null 2>&1 < "$ROOT_DIR/supabase/schema.sql"

echo "==> Granting standard Supabase privileges (RLS still enforces row access)"
psql >/dev/null <<'SQL'
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
SQL

echo "==> Ensuring admin user exists ($ADMIN_EMAIL)"
SRK="$(supabase status -o json 2>/dev/null | grep -oP '"SERVICE_ROLE_KEY":\s*"\K[^"]+')"
API="$(supabase status -o json 2>/dev/null | grep -oP '"API_URL":\s*"\K[^"]+')"
curl -s -X POST "$API/auth/v1/admin/users" \
  -H "apikey: $SRK" -H "Authorization: Bearer $SRK" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\",\"email_confirm\":true,\"user_metadata\":{\"display_name\":\"NIKARI Admin\"}}" \
  >/dev/null || true

echo "==> Done. Public tables:"
psql -tc "select count(*) || ' tables in public schema' from information_schema.tables where table_schema='public';"
