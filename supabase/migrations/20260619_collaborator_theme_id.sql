-- Theme System — atribuição de tema por Colaborador.
-- Adiciona uma única coluna theme_id em collaborator_cosplayers. Esse id resolve
-- automaticamente Card + Frame + Preview a partir do registro de temas no código.
-- Idempotente: seguro rodar mais de uma vez. Não remove nem sobrescreve dados.

-- 1) Coluna de tema (nullable → null usa o card _default).
alter table public.collaborator_cosplayers
  add column if not exists theme_id text;

-- 2) Semeia os temas dos colaboradores premium existentes (apenas se ainda vazio).
update public.collaborator_cosplayers
  set theme_id = 'spirit-blossom'
  where slug = 'sayuri-lly' and theme_id is null;

update public.collaborator_cosplayers
  set theme_id = 'celestial-lily'
  where slug = 'lily-cyber' and theme_id is null;
