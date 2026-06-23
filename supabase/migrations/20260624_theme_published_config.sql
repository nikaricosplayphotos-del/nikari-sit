create table if not exists public.theme_published_config (
  theme_id text primary key,
  layers jsonb not null default '[]'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  published_by uuid references public.users (id) on delete set null
);

alter table public.theme_published_config enable row level security;

create policy "theme_published_config_public_read"
  on public.theme_published_config
  for select
  using (true);
