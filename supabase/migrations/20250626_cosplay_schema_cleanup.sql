-- Limpeza de schema não utilizado no gerenciador de cosplay

alter table public.cosplay_clothing_options
  drop column if exists personal_rating,
  drop column if exists fidelity_score,
  drop column if exists cosplayer_link;

alter table public.cosplay_tasks
  drop column if exists attachments;

drop policy if exists cosplay_garment_editors_access on public.cosplay_garment_editors;
drop table if exists public.cosplay_garment_editors;
