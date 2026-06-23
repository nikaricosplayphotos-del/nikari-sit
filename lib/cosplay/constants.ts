/** Slug público do álbum Colaborador Sayuri — único perfil com gerenciador de cosplay. */
export const COSPLAY_OWNER_SLUG = "sayuri-lly";

export const COSPLAY_PROJECT_STATUSES = ["planejamento", "iniciado", "finalizado"] as const;

export const COSPLAY_STL_STATUSES = [
  "nao_iniciado",
  "preparando",
  "imprimindo",
  "pos_processamento",
  "finalizado"
] as const;

export const COSPLAY_REFERENCE_TYPES = ["oficial", "cosplayer", "fanart"] as const;

export const LEGACY_COSPLAY_REFERENCE_TYPES = ["video", "link"] as const;

export type CosplayReferenceType =
  | (typeof COSPLAY_REFERENCE_TYPES)[number]
  | (typeof LEGACY_COSPLAY_REFERENCE_TYPES)[number];

export const COSPLAY_MATERIAL_CATEGORIES = [
  "tecidos",
  "eva",
  "worbla",
  "impressao_3d",
  "cola",
  "tinta",
  "leds",
  "ferramentas",
  "acessorios"
] as const;

export const COSPLAY_TASK_COLUMNS = [
  "a_fazer",
  "em_andamento",
  "aguardando_material",
  "revisao",
  "concluido"
] as const;

export const COSPLAY_TASK_PRIORITIES = ["baixa", "media", "alta", "urgente"] as const;

export const COSPLAY_PROJECT_STATUS_LABELS: Record<(typeof COSPLAY_PROJECT_STATUSES)[number], string> = {
  planejamento: "Planejamento",
  iniciado: "Iniciado",
  finalizado: "Finalizado"
};

export const COSPLAY_PROJECT_STATUS_META: Record<
  (typeof COSPLAY_PROJECT_STATUSES)[number],
  { dotClass: string; badgeClass: string; stepCurrentClass: string; stepLabelClass: string }
> = {
  planejamento: {
    dotClass: "bg-foreground/35",
    badgeClass: "border-foreground/15 bg-foreground/8 text-foreground/75",
    stepCurrentClass:
      "border-foreground/25 bg-foreground/10 text-foreground/75 ring-2 ring-foreground/15 ring-offset-2 ring-offset-[#0a0609]",
    stepLabelClass: "text-foreground/70"
  },
  iniciado: {
    dotClass: "bg-sky-400",
    badgeClass: "border-sky-400/35 bg-sky-500/15 text-sky-100",
    stepCurrentClass:
      "border-sky-400/70 bg-sky-500/15 text-sky-100 ring-2 ring-sky-400/35 ring-offset-2 ring-offset-[#0a0609]",
    stepLabelClass: "text-sky-100"
  },
  finalizado: {
    dotClass: "bg-success/80",
    badgeClass: "border-success/35 bg-success/15 text-success",
    stepCurrentClass: "border-success/50 bg-success/15 text-success",
    stepLabelClass: "text-success/80"
  }
};

export const COSPLAY_STL_STATUS_LABELS: Record<(typeof COSPLAY_STL_STATUSES)[number], string> = {
  nao_iniciado: "Não iniciado",
  preparando: "Preparando",
  imprimindo: "Imprimindo",
  pos_processamento: "Pós-processamento",
  finalizado: "Finalizado"
};

export const COSPLAY_TASK_COLUMN_LABELS: Record<(typeof COSPLAY_TASK_COLUMNS)[number], string> = {
  a_fazer: "A Fazer",
  em_andamento: "Em Andamento",
  aguardando_material: "Aguardando Material",
  revisao: "Revisão",
  concluido: "Concluído"
};

export const COSPLAY_MATERIAL_CATEGORY_LABELS: Record<(typeof COSPLAY_MATERIAL_CATEGORIES)[number], string> = {
  tecidos: "Tecidos",
  eva: "EVA",
  worbla: "Worbla",
  impressao_3d: "Impressão 3D",
  cola: "Cola",
  tinta: "Tinta",
  leds: "LEDs",
  ferramentas: "Ferramentas",
  acessorios: "Acessórios"
};

export const COSPLAY_REFERENCE_TYPE_LABELS: Record<CosplayReferenceType, string> = {
  oficial: "Imagem oficial",
  fanart: "Fanart",
  cosplayer: "Foto de cosplayer",
  video: "Vídeo",
  link: "Link externo"
};
