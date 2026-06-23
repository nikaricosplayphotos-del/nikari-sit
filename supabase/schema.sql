-- Bootstrap completo do banco NIKARI (instalação nova).
-- Cole no SQL Editor do Supabase.

create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'event_type') then
    create type public.event_type as enum ('eventos', 'ensaios');
  end if;

  if not exists (select 1 from pg_type where typname = 'event_status') then
    create type public.event_status as enum ('published', 'coming_soon');
  end if;

  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('admin', 'user');
  end if;

  if not exists (select 1 from pg_type where typname = 'user_account_status') then
    create type public.user_account_status as enum ('pending', 'active', 'blocked');
  end if;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role public.user_role not null default 'user',
  display_name text,
  status public.user_account_status not null default 'pending',
  linked_cosplayer_slug text,
  profile_theme_id text,
  avatar_image_url text,
  is_site_owner boolean not null default false,
  avatar_photo_id uuid references public.photos(id) on delete set null,
  avatar_crop_x real not null default 0.5,
  avatar_crop_y real not null default 0.5,
  avatar_crop_zoom real not null default 1,
  last_seen_at timestamptz,
  last_sign_out_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists users_email_lower_unique_idx
  on public.users (lower(trim(email)));

create unique index if not exists users_linked_cosplayer_slug_unique_idx
  on public.users (linked_cosplayer_slug)
  where linked_cosplayer_slug is not null;

alter table public.users
  drop constraint if exists users_avatar_crop_zoom_check;

alter table public.users
  add constraint users_avatar_crop_zoom_check
  check (avatar_crop_zoom >= 1 and avatar_crop_zoom <= 3);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cover_image text,
  type public.event_type not null,
  status public.event_status not null default 'published',
  event_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  b2_key text not null,
  thumbnail_key text,
  preview_url text,
  cosplayer text not null default '',
  tags text[] default '{}',
  views integer default 0,
  downloads integer default 0,
  vitrine_pinned boolean not null default false,
  vitrine_order integer,
  vitrine_hidden boolean not null default false,
  vitrine_included boolean not null default false,
  album_order integer,
  width integer,
  height integer,
  file_size_bytes bigint,
  created_at timestamptz default now(),
  url text,
  title text,
  event_id uuid references public.events(id) on delete set null
);

update public.photos
set vitrine_included = true
where event_id is null
  and vitrine_included = false;

create table if not exists public.admin_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  maintenance_enabled boolean not null default false,
  maintenance_enabled_at timestamptz,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, maintenance_enabled)
values (1, false)
on conflict (id) do nothing;

create table if not exists public.download_notifications (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  photo_title text not null default '',
  preview_url text,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.site_visit_notifications (
  id uuid primary key default gen_random_uuid(),
  page_path text not null default '/',
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.site_daily_views (
  day date primary key,
  views integer not null default 0
);

create table if not exists public.cosplayer_profiles (
  slug text primary key,
  display_name text not null,
  external_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.collaborator_cosplayers (
  slug text primary key
);

insert into public.collaborator_cosplayers (slug)
values ('sayuri-lly')
on conflict (slug) do nothing;

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, photo_id)
);

create index if not exists photos_event_id_idx on public.photos(event_id);
create index if not exists photos_vitrine_included_idx on public.photos(vitrine_included) where vitrine_included = true;
create index if not exists photos_cosplayer_lower_idx on public.photos (lower(trim(cosplayer))) where trim(cosplayer) <> '';
create index if not exists photos_tags_idx on public.photos using gin(tags);
create index if not exists photos_title_idx on public.photos using gin(to_tsvector('simple', title));
create index if not exists events_type_idx on public.events(type);
create index if not exists events_status_idx on public.events(status);
create index if not exists events_event_date_idx on public.events(event_date);
create index if not exists download_notifications_created_at_idx on public.download_notifications (created_at desc);
create index if not exists download_notifications_unread_idx on public.download_notifications (read_at) where read_at is null;
create index if not exists site_visit_notifications_created_at_idx on public.site_visit_notifications (created_at desc);
create index if not exists site_visit_notifications_unread_idx on public.site_visit_notifications (read_at) where read_at is null;
create index if not exists favorites_user_id_idx on public.favorites(user_id);
create index if not exists favorites_photo_id_idx on public.favorites(photo_id);
create index if not exists favorites_created_at_idx on public.favorites(created_at desc);

alter table public.users enable row level security;
alter table public.events enable row level security;
alter table public.photos enable row level security;
alter table public.admin_settings enable row level security;
alter table public.site_settings enable row level security;
alter table public.download_notifications enable row level security;
alter table public.site_visit_notifications enable row level security;
alter table public.site_daily_views enable row level security;
alter table public.cosplayer_profiles enable row level security;
alter table public.collaborator_cosplayers enable row level security;
alter table public.favorites enable row level security;

create or replace function public.is_admin()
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
      and role = 'admin'
  );
$$;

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

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_email text := lower(trim(new.email));
  assigned_role public.user_role := case
    when normalized_email = 'matteuseloipessoal@gmail.com' then 'admin'::public.user_role
    else 'user'::public.user_role
  end;
  assigned_status public.user_account_status := case
    when normalized_email = 'matteuseloipessoal@gmail.com' then 'active'::public.user_account_status
    else 'pending'::public.user_account_status
  end;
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
    assigned_role,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(normalized_email, '@', 1)),
    assigned_status
  )
  on conflict (id) do update
  set
    email = excluded.email,
    display_name = coalesce(public.users.display_name, excluded.display_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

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

create or replace function public.increment_photo_downloads(photo_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.photos
  set downloads = coalesce(downloads, 0) + 1
  where id = any(photo_ids);
end;
$$;

create or replace function public.increment_photo_views(photo_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.photos
  set views = coalesce(views, 0) + 1
  where id = any(photo_ids);
end;
$$;

create or replace function public.increment_site_daily_views(view_day date)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_daily_views (day, views)
  values (view_day, 1)
  on conflict (day) do update
  set views = public.site_daily_views.views + 1;
end;
$$;

create or replace function public.reset_photo_downloads()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.photos
  set downloads = 0;
end;
$$;

drop policy if exists "Public can read events" on public.events;
create policy "Public can read events"
on public.events for select
using (true);

drop policy if exists "Admins can manage events" on public.events;
create policy "Admins can manage events"
on public.events for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public can read photos" on public.photos;
create policy "Public can read photos"
on public.photos for select
using (
  public.is_admin()
  or event_id is null
  or exists (
    select 1
    from public.events event_row
    where event_row.id = photos.event_id
      and event_row.status = 'published'
  )
);

drop policy if exists "Admins can manage photos" on public.photos;
create policy "Admins can manage photos"
on public.photos for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
on public.users for select
using (auth.uid() = id or public.is_admin());

drop policy if exists "Active users can read active profiles" on public.users;
create policy "Active users can read active profiles"
on public.users for select
using (public.is_active_user() and status = 'active');

drop policy if exists "Admins can manage users" on public.users;
create policy "Admins can manage users"
on public.users for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users can update own display" on public.users;
create policy "Users can update own display"
on public.users for update
using (auth.uid() = id and public.is_active_user())
with check (auth.uid() = id and public.is_active_user());

create or replace function public.guard_user_self_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' then
    return new;
  end if;

  if public.is_admin() then
    return new;
  end if;

  if old.role is distinct from new.role
     or old.status is distinct from new.status
     or old.linked_cosplayer_slug is distinct from new.linked_cosplayer_slug
     or old.profile_theme_id is distinct from new.profile_theme_id
     or old.is_site_owner is distinct from new.is_site_owner
     or old.email is distinct from new.email then
    raise exception 'Forbidden column update';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_users_self_update on public.users;
create trigger guard_users_self_update
before update on public.users
for each row
execute function public.guard_user_self_update();

drop policy if exists "Admins manage admin settings" on public.admin_settings;
create policy "Admins manage admin settings"
on public.admin_settings for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
on public.site_settings for select
using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
on public.site_settings for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can read download notifications" on public.download_notifications;
create policy "Admins can read download notifications"
on public.download_notifications for select
using (public.is_admin());

drop policy if exists "Admins can update download notifications" on public.download_notifications;
create policy "Admins can update download notifications"
on public.download_notifications for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can read site visit notifications" on public.site_visit_notifications;
create policy "Admins can read site visit notifications"
on public.site_visit_notifications for select
using (public.is_admin());

drop policy if exists "Admins can update site visit notifications" on public.site_visit_notifications;
create policy "Admins can update site visit notifications"
on public.site_visit_notifications for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can read site daily views" on public.site_daily_views;
create policy "Admins can read site daily views"
on public.site_daily_views for select
using (public.is_admin());

drop policy if exists "Public read cosplayer profiles" on public.cosplayer_profiles;
create policy "Public read cosplayer profiles"
on public.cosplayer_profiles for select
using (true);

drop policy if exists "Admins manage cosplayer profiles" on public.cosplayer_profiles;
create policy "Admins manage cosplayer profiles"
on public.cosplayer_profiles for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public read collaborator cosplayers" on public.collaborator_cosplayers;
create policy "Public read collaborator cosplayers"
on public.collaborator_cosplayers for select
using (true);

drop policy if exists "Admins manage collaborator cosplayers" on public.collaborator_cosplayers;
create policy "Admins manage collaborator cosplayers"
on public.collaborator_cosplayers for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Active users manage own favorites" on public.favorites;
create policy "Active users manage own favorites"
on public.favorites for all
using (auth.uid() = user_id and public.is_active_user())
with check (auth.uid() = user_id and public.is_active_user());

drop policy if exists "Active users read favorites" on public.favorites;
create policy "Active users read favorites"
on public.favorites for select
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins manage all favorites" on public.favorites;
create policy "Admins manage all favorites"
on public.favorites for all
using (public.is_admin())
with check (public.is_admin());

update public.users
set status = 'active'
where role = 'admin' and status = 'pending';

create or replace function public.can_access_cosplay_manager()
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
      and (
        role = 'admin'
        or (
          status = 'active'
          and linked_cosplayer_slug = 'sayuri-lly'
        )
      )
  );
$$;

create table if not exists public.admin_impersonation_sessions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.users(id) on delete cascade,
  target_user_id uuid not null references public.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index if not exists admin_impersonation_sessions_admin_idx
  on public.admin_impersonation_sessions (admin_id, started_at desc);

create index if not exists admin_impersonation_sessions_target_idx
  on public.admin_impersonation_sessions (target_user_id, started_at desc);

alter table public.admin_impersonation_sessions enable row level security;

drop policy if exists "Admins read impersonation sessions" on public.admin_impersonation_sessions;
create policy "Admins read impersonation sessions"
on public.admin_impersonation_sessions for select
using (public.is_admin());

drop policy if exists "Admins insert impersonation sessions" on public.admin_impersonation_sessions;
create policy "Admins insert impersonation sessions"
on public.admin_impersonation_sessions for insert
with check (public.is_admin() and admin_id = auth.uid());

drop policy if exists "Admins update impersonation sessions" on public.admin_impersonation_sessions;
create policy "Admins update impersonation sessions"
on public.admin_impersonation_sessions for update
using (public.is_admin() and admin_id = auth.uid())
with check (public.is_admin() and admin_id = auth.uid());

create unique index if not exists cosplay_reference_categories_project_name_unique
  on public.cosplay_reference_categories (project_id, lower(trim(name)));

create or replace function public.guard_cosplay_reference_limit()
returns trigger
language plpgsql
as $$
declare
  reference_count integer;
begin
  select count(*)::integer
  into reference_count
  from public.cosplay_references
  where project_id = new.project_id;

  if reference_count >= 30 then
    raise exception 'Limite de 30 referências por projeto atingido.'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists cosplay_reference_limit_guard on public.cosplay_references;

create trigger cosplay_reference_limit_guard
  before insert on public.cosplay_references
  for each row
  execute function public.guard_cosplay_reference_limit();

create index if not exists cosplay_references_project_sort_idx
  on public.cosplay_references (project_id, sort_order);

create index if not exists cosplay_clothing_options_project_sort_idx
  on public.cosplay_clothing_options (project_id, sort_order);

create index if not exists cosplay_materials_project_sort_idx
  on public.cosplay_materials (project_id, sort_order);

create index if not exists cosplay_fabrics_project_sort_idx
  on public.cosplay_fabrics (project_id, sort_order);

create index if not exists cosplay_stl_files_project_sort_idx
  on public.cosplay_stl_files (project_id, sort_order);

create index if not exists cosplay_tasks_project_sort_idx
  on public.cosplay_tasks (project_id, sort_order);

create index if not exists cosplay_finances_project_date_idx
  on public.cosplay_finances (project_id, entry_date);

create index if not exists cosplay_notes_project_updated_idx
  on public.cosplay_notes (project_id, updated_at desc);

create index if not exists cosplay_visual_comparisons_project_created_idx
  on public.cosplay_visual_comparisons (project_id, created_at);

create index if not exists cosplay_projects_slug_updated_idx
  on public.cosplay_projects (cosplayer_slug, updated_at desc);

create index if not exists photos_event_album_order_idx
  on public.photos (event_id, album_order nulls last, created_at desc);

create index if not exists photos_vitrine_sort_idx
  on public.photos (vitrine_included, vitrine_hidden, vitrine_pinned desc, vitrine_order, created_at desc)
  where vitrine_included = true;

create index if not exists events_created_at_idx
  on public.events (created_at desc);

create index if not exists users_status_pending_idx
  on public.users (status)
  where status = 'pending';
