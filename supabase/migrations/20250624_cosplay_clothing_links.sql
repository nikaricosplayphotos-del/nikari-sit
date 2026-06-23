alter table public.cosplay_clothing_options
  add column if not exists cosplayer_link text,
  add column if not exists preview_image_url text;
