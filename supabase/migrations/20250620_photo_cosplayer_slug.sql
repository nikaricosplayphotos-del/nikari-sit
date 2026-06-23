-- Slug persistido para consultas de cosplayer sem varredura completa da tabela.

alter table public.photos
  add column if not exists cosplayer_slug text;

create or replace function public.photo_cosplayer_slug(value text)
returns text
language sql
immutable
as $$
  select case
    when value is null or trim(value) = '' then null
    when trim(value) in ('--', '__dash__') then '__dash__'
    else regexp_replace(
      regexp_replace(
        lower(trim(leading '@' from trim(value))),
        '[^a-z0-9]+',
        '-',
        'g'
      ),
      '^-+|-+$',
      '',
      'g'
    )
  end;
$$;

update public.photos
set cosplayer_slug = public.photo_cosplayer_slug(cosplayer)
where cosplayer_slug is distinct from public.photo_cosplayer_slug(cosplayer);

create index if not exists photos_cosplayer_slug_idx
  on public.photos (cosplayer_slug)
  where cosplayer_slug is not null and cosplayer_slug <> '';

create or replace function public.sync_photo_cosplayer_slug()
returns trigger
language plpgsql
as $$
begin
  new.cosplayer_slug := public.photo_cosplayer_slug(new.cosplayer);
  return new;
end;
$$;

drop trigger if exists photos_sync_cosplayer_slug on public.photos;

create trigger photos_sync_cosplayer_slug
before insert or update of cosplayer on public.photos
for each row
execute function public.sync_photo_cosplayer_slug();
