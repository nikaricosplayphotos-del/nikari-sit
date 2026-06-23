-- Vínculo usuário ↔ cosplayer (um slug por usuário, um usuário por slug)

alter table public.users
  add column if not exists linked_cosplayer_slug text;

create unique index if not exists users_linked_cosplayer_slug_unique_idx
  on public.users (linked_cosplayer_slug)
  where linked_cosplayer_slug is not null;
