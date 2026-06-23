alter table public.cosplay_stl_files
  add column if not exists preview_image_url text,
  add column if not exists file_value numeric(12, 2),
  add column if not exists purchased boolean not null default false;

alter table public.cosplay_fabrics
  add column if not exists preview_image_url text,
  add column if not exists purchased boolean not null default false,
  add column if not exists value numeric(12, 2);

update public.cosplay_fabrics
set value = price_per_meter
where value is null and price_per_meter is not null;

create table if not exists public.cosplay_wig_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  shop_name text not null,
  value numeric(12, 2),
  preview_image_url text,
  purchased boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_makeup_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.cosplay_wig_items enable row level security;
alter table public.cosplay_makeup_images enable row level security;

drop policy if exists cosplay_wig_items_access on public.cosplay_wig_items;
create policy cosplay_wig_items_access on public.cosplay_wig_items
  for all using (
    exists (
      select 1 from public.cosplay_projects p
      where p.id = project_id and p.cosplayer_slug = 'sayuri-lly'
    )
  );

drop policy if exists cosplay_makeup_images_access on public.cosplay_makeup_images;
create policy cosplay_makeup_images_access on public.cosplay_makeup_images
  for all using (
    exists (
      select 1 from public.cosplay_projects p
      where p.id = project_id and p.cosplayer_slug = 'sayuri-lly'
    )
  );
