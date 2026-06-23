import { COSPLAY_PROJECT_STATUSES } from "./constants";

export const COSPLAY_PROJECT_TYPES = ["cosplan", "cosplay"] as const;
export const COSPLAY_PROJECT_OBJECTIVES = ["competicao", "casual", "diversao"] as const;

type CosplayProjectStatus = (typeof COSPLAY_PROJECT_STATUSES)[number];

export type CosplayProjectType = (typeof COSPLAY_PROJECT_TYPES)[number];
export type CosplayProjectObjective = (typeof COSPLAY_PROJECT_OBJECTIVES)[number];

export const COSPLAY_PROJECT_TYPE_META: Record<
  CosplayProjectType,
  { label: string; description: string; badgeClass: string; ringClass: string }
> = {
  cosplan: {
    label: "COSPLAN",
    description: "Projeto futuro que ainda está sendo montado.",
    badgeClass: "border-violet-400/35 bg-violet-500/15 text-violet-200",
    ringClass: "ring-violet-400/40"
  },
  cosplay: {
    label: "COSPLAY",
    description: "Cosplay já existente que será utilizado, melhorado ou acompanhado.",
    badgeClass: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
    ringClass: "ring-emerald-400/40"
  }
};

export const COSPLAY_PROJECT_OBJECTIVE_META: Record<
  CosplayProjectObjective,
  { label: string; badgeClass: string; cardClass: string; dotClass: string }
> = {
  competicao: {
    label: "COMPETIÇÃO",
    badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-100",
    cardClass: "border-amber-400/30 bg-gradient-to-br from-amber-500/10 to-amber-900/10 hover:border-amber-400/50",
    dotClass: "bg-amber-400"
  },
  casual: {
    label: "CASUAL",
    badgeClass: "border-sky-400/40 bg-sky-500/15 text-sky-100",
    cardClass: "border-sky-400/30 bg-gradient-to-br from-sky-500/10 to-sky-900/10 hover:border-sky-400/50",
    dotClass: "bg-sky-400"
  },
  diversao: {
    label: "DIVERSÃO",
    badgeClass: "border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-100",
    cardClass: "border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-500/10 to-violet-900/10 hover:border-fuchsia-400/50",
    dotClass: "bg-fuchsia-400"
  }
};

export function resolveProjectType(value: string | null | undefined): CosplayProjectType {
  return value === "cosplan" ? "cosplan" : "cosplay";
}

export function resolveProjectObjective(value: string | null | undefined): CosplayProjectObjective {
  if (value === "competicao" || value === "diversao") return value;
  return "casual";
}

export function getProjectDisplayName(project: {
  character_name: string | null;
  name: string;
}) {
  return project.character_name?.trim() || project.name;
}

export function resolveProjectStatus(value: string | null | undefined): CosplayProjectStatus {
  if (value === "iniciado" || value === "finalizado") {
    return value;
  }

  if (
    value === "comprando_materiais" ||
    value === "producao" ||
    value === "ajustes_finais" ||
    value === "competindo"
  ) {
    return "iniciado";
  }

  return "planejamento";
}

/** Valor legado para bancos ainda sem o enum `iniciado`. */
export function encodeProjectStatusForDatabase(status: CosplayProjectStatus): string {
  return status;
}

export function getLegacyProjectStatusFallback(status: CosplayProjectStatus): string | null {
  if (status === "iniciado") {
    return "producao";
  }

  return null;
}

export function isProjectStatusEnumError(message: string) {
  return /cosplay_project_status/i.test(message);
}

/** Primeira letra de cada palavra em maiúsculo (ex.: "columbina columbai" → "Columbina Columbai"). */
export function capitalizeWords(value: string): string {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}
