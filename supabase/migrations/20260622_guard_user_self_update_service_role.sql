-- Service role updates must bypass guard_user_self_update (auth.uid() is null with service role).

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
     or old.email is distinct from new.email then
    raise exception 'Forbidden column update';
  end if;

  return new;
end;
$$;
