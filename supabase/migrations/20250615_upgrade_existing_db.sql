-- Upgrade idempotente para bancos NIKARI já existentes.
-- Cole no SQL Editor do Supabase (uma vez).

-- Colunas de comunidade em users
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_account_status') then
    create type public.user_account_status as enum ('pending', 'active', 'blocked');
  end if;
end $$;

alter table public.users
  add column if not exists display_name text,
  add column if not exists status public.user_account_status not null default 'pending',
  add column if not exists last_seen_at timestamptz,
  add column if not exists last_sign_out_at timestamptz,
  add column if not exists created_at timestamptz not null default now();

update public.users
set created_at = now()
where created_at is null;

update public.users
set status = 'active'
where role = 'admin' and status = 'pending';

-- Email case-insensitive
update public.users
set email = lower(trim(email))
where email <> lower(trim(email));

drop index if exists public.users_email_lower_unique_idx;

create unique index if not exists users_email_lower_unique_idx
  on public.users (lower(trim(email)));

-- admin_settings (Effect Lab / métricas internas)
create table if not exists public.admin_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

drop policy if exists "Admins manage admin settings" on public.admin_settings;
create policy "Admins manage admin settings"
on public.admin_settings for all
using (public.is_admin())
with check (public.is_admin());

-- vip_cosplayers + migração do legado site_settings
create table if not exists public.vip_cosplayers (
  slug text primary key
);

insert into public.vip_cosplayers (slug)
select distinct lower(trim(slug))
from public.site_settings,
  lateral jsonb_array_elements_text(
    case
      when value ~ '^\s*\[' then value::jsonb
      else '[]'::jsonb
    end
  ) as slug
where key = 'vip_cosplayer_slugs'
  and trim(slug) <> ''
on conflict (slug) do nothing;

insert into public.vip_cosplayers (slug)
values ('sayuri-lly')
on conflict (slug) do nothing;

alter table public.vip_cosplayers enable row level security;

drop policy if exists "Public read vip cosplayers" on public.vip_cosplayers;
create policy "Public read vip cosplayers"
on public.vip_cosplayers for select
using (true);

drop policy if exists "Admins manage vip cosplayers" on public.vip_cosplayers;
create policy "Admins manage vip cosplayers"
on public.vip_cosplayers for all
using (public.is_admin())
with check (public.is_admin());

-- favorites
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, photo_id)
);

create index if not exists favorites_user_id_idx on public.favorites(user_id);
create index if not exists favorites_photo_id_idx on public.favorites(photo_id);
create index if not exists favorites_created_at_idx on public.favorites(created_at desc);

alter table public.favorites enable row level security;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users
    where id = auth.uid()
      and status = 'active'
  );
$$;

drop policy if exists "Active users can read active profiles" on public.users;
create policy "Active users can read active profiles"
on public.users for select
using (public.is_active_user() and status = 'active');

drop policy if exists "Users can update own display" on public.users;
create policy "Users can update own display"
on public.users for update
using (auth.uid() = id and public.is_active_user())
with check (auth.uid() = id and public.is_active_user());

drop policy if exists "Active users manage own favorites" on public.favorites;
create policy "Active users manage own favorites"
on public.favorites for all
using (auth.uid() = user_id and public.is_active_user())
with check (auth.uid() = user_id and public.is_active_user());

drop policy if exists "Active users read favorites" on public.favorites;
create policy "Active users read favorites"
on public.favorites for select
using (public.is_active_user() or public.is_admin());

drop policy if exists "Admins manage all favorites" on public.favorites;
create policy "Admins manage all favorites"
on public.favorites for all
using (public.is_admin())
with check (public.is_admin());

-- Auth helpers
create or replace function public.auth_email_exists(check_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from auth.users
    where lower(email) = lower(trim(check_email))
  );
$$;

revoke all on function public.auth_email_exists(text) from public;
grant execute on function public.auth_email_exists(text) to service_role;

create or replace function public.auth_user_id_by_email(check_email text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from auth.users
  where lower(trim(email)) = lower(trim(check_email))
  limit 1;
$$;

revoke all on function public.auth_user_id_by_email(text) from public;
grant execute on function public.auth_user_id_by_email(text) to service_role;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_email text := lower(trim(new.email));
begin
  if exists (
    select 1
    from public.users
    where lower(trim(email)) = normalized_email
      and id <> new.id
  ) then
    raise exception 'email_already_registered';
  end if;

  insert into public.users (id, email, role, display_name, status)
  values (
    new.id,
    normalized_email,
    'user',
    coalesce(new.raw_user_meta_data->>'display_name', split_part(normalized_email, '@', 1)),
    'pending'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    display_name = coalesce(public.users.display_name, excluded.display_name);

  return new;
end;
$$;

-- Remove legado não utilizado
alter table public.events drop column if exists description;

alter table public.vip_cosplayers drop column if exists created_at;

alter table public.users
  drop column if exists is_vip,
  drop column if exists vip_frame,
  drop column if exists avatar_url;

drop type if exists public.vip_frame_type;

drop table if exists public.site_settings;
