alter table public.cosplay_projects
  add column if not exists cover_image_url text;
