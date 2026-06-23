-- Módulo privado de gerenciamento de cosplay (sayuri-lly + admin)

create type public.cosplay_project_status as enum (
  'planejamento',
  'comprando_materiais',
  'producao',
  'ajustes_finais',
  'finalizado',
  'competindo'
);

create type public.cosplay_stl_status as enum (
  'nao_iniciado',
  'preparando',
  'imprimindo',
  'pos_processamento',
  'finalizado'
);

create type public.cosplay_reference_type as enum (
  'oficial',
  'fanart',
  'cosplayer',
  'video',
  'link'
);

create type public.cosplay_material_category as enum (
  'tecidos',
  'eva',
  'worbla',
  'impressao_3d',
  'cola',
  'tinta',
  'leds',
  'ferramentas',
  'acessorios'
);

create type public.cosplay_task_column as enum (
  'a_fazer',
  'em_andamento',
  'aguardando_material',
  'revisao',
  'concluido'
);

create type public.cosplay_task_priority as enum (
  'baixa',
  'media',
  'alta',
  'urgente'
);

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
        or linked_cosplayer_slug = 'sayuri-lly'
      )
  );
$$;

create table if not exists public.cosplay_projects (
  id uuid primary key default gen_random_uuid(),
  cosplayer_slug text not null default 'sayuri-lly',
  name text not null,
  character_name text,
  source_media text,
  target_event text,
  competition_date date,
  description text,
  status public.cosplay_project_status not null default 'planejamento',
  progress smallint not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosplay_references (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  type public.cosplay_reference_type not null default 'oficial',
  title text,
  url text,
  file_url text,
  folder text,
  tags text[] not null default '{}',
  comment text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_clothing_options (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  shop_name text not null,
  link text,
  price numeric(12, 2),
  shipping numeric(12, 2),
  personal_rating smallint check (personal_rating >= 1 and personal_rating <= 5),
  quality_score smallint check (quality_score >= 1 and quality_score <= 5),
  fidelity_score smallint check (fidelity_score >= 1 and fidelity_score <= 5),
  delivery_time text,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_visual_comparisons (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  name text not null default 'Comparação',
  original_image_url text,
  comparison_image_url text,
  annotations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosplay_garment_editors (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  name text not null default 'Editor de roupa',
  image_url text,
  annotations jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosplay_materials (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  category public.cosplay_material_category not null default 'acessorios',
  name text not null,
  quantity numeric(12, 2),
  unit text,
  value numeric(12, 2),
  purchased boolean not null default false,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_fabrics (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  fabric_name text not null,
  color text,
  shop text,
  price_per_meter numeric(12, 2),
  quantity_needed numeric(12, 2),
  quantity_purchased numeric(12, 2),
  shop_link text,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_stl_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  name text not null,
  file_url text,
  original_link text,
  scale_used text,
  printer_used text,
  estimated_time text,
  status public.cosplay_stl_status not null default 'nao_iniciado',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_finances (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  category text not null,
  planned_value numeric(12, 2),
  spent_value numeric(12, 2),
  entry_date date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.cosplay_competition_plans (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.cosplay_projects(id) on delete cascade,
  event_name text,
  category text,
  event_date date,
  location text,
  rules text,
  judging_criteria text,
  attachments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosplay_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  title text not null,
  description text,
  priority public.cosplay_task_priority not null default 'media',
  due_date date,
  board_column public.cosplay_task_column not null default 'a_fazer',
  attachments jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cosplay_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.cosplay_projects(id) on delete cascade,
  title text not null,
  content text not null default '',
  checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cosplay_projects_slug_idx on public.cosplay_projects (cosplayer_slug);
create index if not exists cosplay_projects_status_idx on public.cosplay_projects (status);
create index if not exists cosplay_references_project_idx on public.cosplay_references (project_id);
create index if not exists cosplay_tasks_project_column_idx on public.cosplay_tasks (project_id, board_column);

alter table public.cosplay_projects enable row level security;
alter table public.cosplay_references enable row level security;
alter table public.cosplay_clothing_options enable row level security;
alter table public.cosplay_visual_comparisons enable row level security;
alter table public.cosplay_garment_editors enable row level security;
alter table public.cosplay_materials enable row level security;
alter table public.cosplay_fabrics enable row level security;
alter table public.cosplay_stl_files enable row level security;
alter table public.cosplay_finances enable row level security;
alter table public.cosplay_competition_plans enable row level security;
alter table public.cosplay_tasks enable row level security;
alter table public.cosplay_notes enable row level security;

create policy cosplay_projects_access on public.cosplay_projects
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_references_access on public.cosplay_references
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_clothing_options_access on public.cosplay_clothing_options
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_visual_comparisons_access on public.cosplay_visual_comparisons
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_garment_editors_access on public.cosplay_garment_editors
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_materials_access on public.cosplay_materials
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_fabrics_access on public.cosplay_fabrics
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_stl_files_access on public.cosplay_stl_files
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_finances_access on public.cosplay_finances
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_competition_plans_access on public.cosplay_competition_plans
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_tasks_access on public.cosplay_tasks
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());

create policy cosplay_notes_access on public.cosplay_notes
  for all using (public.can_access_cosplay_manager())
  with check (public.can_access_cosplay_manager());
