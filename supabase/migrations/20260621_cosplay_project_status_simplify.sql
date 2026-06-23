alter table public.cosplay_projects
  alter column status drop default;

alter table public.cosplay_projects
  alter column status type text using status::text;

update public.cosplay_projects
set status = 'iniciado'
where status in ('comprando_materiais', 'producao', 'ajustes_finais', 'competindo');

drop type if exists public.cosplay_project_status;

create type public.cosplay_project_status as enum (
  'planejamento',
  'iniciado',
  'finalizado'
);

alter table public.cosplay_projects
  alter column status type public.cosplay_project_status
  using status::public.cosplay_project_status;

alter table public.cosplay_projects
  alter column status set default 'planejamento';
