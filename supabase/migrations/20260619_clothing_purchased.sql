alter table public.cosplay_clothing_options
  add column if not exists purchased boolean not null default false;
