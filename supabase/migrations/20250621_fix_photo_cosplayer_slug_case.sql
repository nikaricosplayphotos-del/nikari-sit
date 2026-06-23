-- Corrige photo_cosplayer_slug: lower() deve rodar ANTES de [^a-z0-9]+.
-- Bug: maiúsculas eram trocadas por '-' antes do lower(), gerando slugs sem a 1ª letra.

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

-- Reprocessa todos os registros existentes.
update public.photos
set cosplayer_slug = public.photo_cosplayer_slug(cosplayer);

-- Garante trigger ativo para inserts/updates futuros.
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

-- ── Validação (rodar após a migration) ──────────────────────────────────────
--
-- 1) Casos de teste esperados — todas as linhas devem ter ok = true:
--
-- select
--   input,
--   public.photo_cosplayer_slug(input) as slug,
--   expected,
--   public.photo_cosplayer_slug(input) = expected as ok
-- from (
--   values
--     ('Sayuri Lly', 'sayuri-lly'),
--     ('Lily Cyber', 'lily-cyber'),
--     ('@Nikari', 'nikari'),
--     ('Ahri KDA', 'ahri-kda'),
--     ('2B Nier', '2b-nier'),
--     ('--', '__dash__'),
--     ('__dash__', '__dash__')
-- ) as cases(input, expected);
--
-- 2) Nenhum registro deve ficar dessincronizado — deve retornar 0 linhas:
--
-- select count(*) as mismatched_rows
-- from public.photos
-- where cosplayer_slug is distinct from public.photo_cosplayer_slug(cosplayer);
--
-- 3) Amostra de cosplayers reais com slug corrigido:
--
-- select distinct cosplayer, cosplayer_slug
-- from public.photos
-- where trim(cosplayer) <> ''
-- order by cosplayer
-- limit 30;
