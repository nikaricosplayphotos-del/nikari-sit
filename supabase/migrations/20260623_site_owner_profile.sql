alter table public.users
  add column if not exists profile_theme_id text,
  add column if not exists avatar_image_url text,
  add column if not exists is_site_owner boolean not null default false;

comment on column public.users.profile_theme_id is 'Tema de card personalizado sem vínculo de cosplayer (ex.: abyssal-tide).';
comment on column public.users.avatar_image_url is 'URL pública de avatar enviado pelo usuário (sem foto do acervo).';
comment on column public.users.is_site_owner is 'Fotógrafo / criador do site — perfil destacado na comunidade.';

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

-- Seed roda fora de sessão autenticada (SQL Editor / migrations); o trigger bloquearia is_site_owner/profile_theme_id.
alter table public.users disable trigger guard_users_self_update;

update public.users
set
  profile_theme_id = 'abyssal-tide',
  is_site_owner = true,
  display_name = coalesce(nullif(trim(display_name), ''), 'NIKARI')
where lower(trim(email)) = 'nikari@gmail.com';

alter table public.users enable trigger guard_users_self_update;
