alter table public.cosplay_projects
  add column if not exists project_type text,
  add column if not exists project_objective text;

alter table public.cosplay_projects
  drop constraint if exists cosplay_projects_project_type_check;

alter table public.cosplay_projects
  add constraint cosplay_projects_project_type_check
  check (project_type is null or project_type in ('cosplan', 'cosplay'));

alter table public.cosplay_projects
  drop constraint if exists cosplay_projects_project_objective_check;

alter table public.cosplay_projects
  add constraint cosplay_projects_project_objective_check
  check (project_objective is null or project_objective in ('competicao', 'casual', 'diversao'));

update public.cosplay_projects
set project_type = coalesce(project_type, 'cosplay'),
    project_objective = coalesce(project_objective, 'casual')
where project_type is null or project_objective is null;
