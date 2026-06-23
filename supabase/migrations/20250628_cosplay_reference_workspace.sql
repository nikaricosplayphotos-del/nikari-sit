create table if not exists public.cosplay_reference_categories (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists cosplay_reference_categories_project_idx
  on public.cosplay_reference_categories (project_id, sort_order);

alter table public.cosplay_references
  add column if not exists category_id uuid references public.cosplay_reference_categories(id) on delete set null;

alter table public.cosplay_visual_comparisons
  add column if not exists images jsonb not null default '[]'::jsonb,
  add column if not exists settings jsonb not null default '{}'::jsonb;

alter table public.cosplay_reference_categories enable row level security;

create policy cosplay_reference_categories_access on public.cosplay_reference_categories
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());
