# AGENTS.md

## Cursor Cloud specific instructions

NIKARI is a Next.js 16 (App Router, Turbopack) photography/cosplay platform backed by
Supabase (Auth + Postgres) and Backblaze B2 (image storage). For local development the
Supabase backend runs as a **local Supabase stack via Docker + the Supabase CLI**.

### Services

| Service | Start command | Notes |
| --- | --- | --- |
| Docker daemon | `sudo dockerd` (background) | Required by the Supabase CLI. Uses `fuse-overlayfs` storage driver in this VM. |
| Local Supabase stack | `supabase start` | Postgres on `54322`, API/Auth/REST on `54321`, Studio on `54323`. First run pulls images. |
| Next.js dev server | `npm run dev` | Port `3000`. Reads `.env.local`. |

`.env.local` (gitignored) holds the local Supabase URL + JWT keys taken from
`supabase status` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`). Backblaze B2 vars are optional — only upload / delete /
storage-audit flows need real B2 credentials; browsing, auth, and admin work without them.

### Database bootstrap (non-obvious — read before resetting the DB)

Run `bash scripts/dev-db-bootstrap.sh` after `supabase start` to populate a clean DB.
Do **not** rely on `supabase db reset` / the full migration history for a fresh DB:

- `supabase/schema.sql` is the canonical fresh-install bootstrap ("instalação nova").
- `schema.sql` has a forward reference (`users` → `photos`), so it must be applied
  2–3 times until it converges (every statement is idempotent).
- `schema.sql` references `cosplay_*` tables in policies/indexes but does **not** create
  them; those come from `20250622_cosplay_manager.sql` and later additive migrations.
- Migrations `20250615_upgrade_existing_db.sql` and `20250617_install_correct_project.sql`
  `drop table public.site_settings` and assume a pre-existing DB — they must be **skipped**
  on a clean database (the bootstrap script skips them).
- The local Supabase stack only auto-grants `TRUNCATE/REFERENCES/TRIGGER` to `anon` /
  `authenticated`; hosted Supabase also grants `SELECT/INSERT/UPDATE` and relies on RLS.
  The bootstrap script applies the standard Supabase grants (RLS still enforces row
  access). **Without these grants the middleware fails closed**: it can't read
  `site_settings` with the anon key, treats the site as in maintenance, and every page
  `307`-redirects to `/maintenance`.

### Auth / admin

- The `handle_new_user` trigger auto-promotes the email `matteuseloipessoal@gmail.com`
  to `admin` + `active`. The bootstrap script creates that account
  (password `NikariDev123!`) for local testing. Other signups land as `pending`.
- Site-owner profile seeding targets `nikari@gmail.com`.

### Tests / lint / build

- Unit tests: `npm run test` (Vitest, no backend needed).
- Typecheck: `npm run typecheck`.
- Lint: `npm run lint` currently fails due to a pre-existing `FlatCompat` +
  `eslint-config-next` incompatibility under ESLint 9.39 (circular-JSON in the
  config-validator) — unrelated to environment setup.
