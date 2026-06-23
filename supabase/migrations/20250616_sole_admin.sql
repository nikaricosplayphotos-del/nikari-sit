-- Único admin: matteuseloipessoal@gmail.com
-- Cole no SQL Editor do Supabase (idempotente).

-- Rebaixa qualquer "admin" que não seja o Matteus
update public.users
set role = 'user', status = 'pending'
where role = 'admin'
  and lower(trim(email)) <> 'matteuseloipessoal@gmail.com';

-- Garante admin do Matteus
update public.users
set role = 'admin', status = 'active'
where lower(trim(email)) = 'matteuseloipessoal@gmail.com';

-- Cria perfis públicos faltando a partir do Auth (ex.: sayuri@gmail.com)
insert into public.users (id, email, role, display_name, status)
select
  au.id,
  lower(trim(au.email)),
  case
    when lower(trim(au.email)) = 'matteuseloipessoal@gmail.com' then 'admin'::public.user_role
    else 'user'::public.user_role
  end,
  coalesce(au.raw_user_meta_data->>'display_name', split_part(lower(trim(au.email)), '@', 1)),
  case
    when lower(trim(au.email)) = 'matteuseloipessoal@gmail.com' then 'active'::public.user_account_status
    else 'pending'::public.user_account_status
  end
from auth.users au
where not exists (
  select 1 from public.users pu where pu.id = au.id
);

-- Trigger de novos cadastros com a mesma regra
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
    display_name = coalesce(public.users.display_name, excluded.display_name),
    role = case
      when excluded.email = 'matteuseloipessoal@gmail.com' then 'admin'::public.user_role
      when public.users.role = 'admin' and excluded.email <> 'matteuseloipessoal@gmail.com' then 'user'::public.user_role
      else public.users.role
    end,
    status = case
      when excluded.email = 'matteuseloipessoal@gmail.com' then 'active'::public.user_account_status
      when public.users.role = 'admin' and excluded.email <> 'matteuseloipessoal@gmail.com' then 'pending'::public.user_account_status
      else public.users.status
    end;

  return new;
end;
$$;

-- Conferência
select id, email, role, status
from public.users
order by email;
