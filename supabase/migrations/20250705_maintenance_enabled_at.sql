alter table public.site_settings
  add column if not exists maintenance_enabled_at timestamptz;

update public.site_settings
set maintenance_enabled_at = updated_at
where maintenance_enabled = true
  and maintenance_enabled_at is null;
