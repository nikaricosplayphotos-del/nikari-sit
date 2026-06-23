alter table public.cosplay_references
  add column if not exists is_primary boolean not null default false;

create unique index if not exists cosplay_references_one_primary_per_project_idx
  on public.cosplay_references (project_id)
  where is_primary = true;
