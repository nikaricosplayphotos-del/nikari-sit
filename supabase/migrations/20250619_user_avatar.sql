-- Foto de perfil da comunidade (recorte do álbum do cosplayer vinculado)

alter table public.users
  add column if not exists avatar_photo_id uuid references public.photos(id) on delete set null,
  add column if not exists avatar_crop_x real not null default 0.5,
  add column if not exists avatar_crop_y real not null default 0.5,
  add column if not exists avatar_crop_zoom real not null default 1;

alter table public.users
  drop constraint if exists users_avatar_crop_zoom_check;

alter table public.users
  add constraint users_avatar_crop_zoom_check
  check (avatar_crop_zoom >= 1 and avatar_crop_zoom <= 3);
