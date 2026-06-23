-- Renomeia VIP -> Collaborator no banco, preservando 100% dos dados.
-- Estratégia: RENAME da tabela (operação atômica, não copia nem apaga linhas).
-- Idempotente: seguro rodar mais de uma vez.

-- 1) Renomeia a tabela apenas se a antiga existir e a nova ainda não.
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'vip_cosplayers'
  ) and not exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'collaborator_cosplayers'
  ) then
    alter table public.vip_cosplayers rename to collaborator_cosplayers;
  end if;
end $$;

-- 2) Garante a tabela (caso seja uma instalação nova, sem a tabela legada).
create table if not exists public.collaborator_cosplayers (
  slug text primary key
);

-- 3) RLS continua habilitado após o rename; reforça por segurança.
alter table public.collaborator_cosplayers enable row level security;

-- 4) Recria as policies com a nova nomenclatura (remove tanto o nome antigo
--    quanto o novo antes de criar, para ser idempotente).
drop policy if exists "Public read vip cosplayers" on public.collaborator_cosplayers;
drop policy if exists "Public read collaborator cosplayers" on public.collaborator_cosplayers;
create policy "Public read collaborator cosplayers"
  on public.collaborator_cosplayers for select using (true);

drop policy if exists "Admins manage vip cosplayers" on public.collaborator_cosplayers;
drop policy if exists "Admins manage collaborator cosplayers" on public.collaborator_cosplayers;
create policy "Admins manage collaborator cosplayers"
  on public.collaborator_cosplayers for all
  using (public.is_admin()) with check (public.is_admin());

-- 5) Garante Sayuri e Lily como Colaboradoras (idempotente, não remove nada).
insert into public.collaborator_cosplayers (slug)
values ('sayuri-lly'), ('lily-cyber')
on conflict (slug) do nothing;
